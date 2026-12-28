import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db.js'
import { adminOnly, canWrite } from '../middleware/auth.js'
import { createDeployment } from '../services/pipeline.js'
import { projectInclude, toDeploymentDto, toEnvironmentDto, toProjectDto } from '../services/mappers.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { conflict, notFound } from '../utils/errors.js'
import { slugify } from '../utils/misc.js'

const router = Router()

/** 'Production' -> 'PRODUCTION' (the UI sends display labels) */
export const envEnum = z
  .string()
  .transform((v) => v.toUpperCase())
  .pipe(z.enum(['DEVELOPMENT', 'STAGING', 'PRODUCTION']))

const createSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(60),
  description: z.string().trim().max(300).optional().default(''),
  repoUrl: z.string().trim().min(1, 'Repository URL is required.').max(200),
  branch: z.string().trim().max(100).optional().default(''),
  environment: envEnum.default('DEVELOPMENT'),
  containerPort: z.number().int().min(1).max(65535).optional(),
  hostPort: z.number().int().min(1024).max(65535).nullable().optional(),
})

const RESERVED_PORTS = [4000, 5173, 5432]
const envVarsSchema = z
  .record(z.string().regex(/^[A-Za-z_][A-Za-z0-9_]*$/, 'Env var names may only contain letters, digits and _'), z.string().max(2000))
  .refine((o) => Object.keys(o).length <= 50, 'Too many environment variables (max 50).')

const updateSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  description: z.string().trim().max(300).optional(),
  repoUrl: z.string().trim().min(1).max(200).optional(),
  branch: z.string().trim().min(1).max(100).optional(),
  environment: envEnum.optional(),
  workflow: z.string().trim().min(1).max(100).optional(),
  autoDeploy: z.string().trim().min(1).max(60).optional(),
  healthEndpoint: z.string().trim().startsWith('/', 'Health endpoint must start with "/".').max(200).optional(),
  containerPort: z.number().int().min(1).max(65535).optional(),
  hostPort: z.number().int().min(1024).max(65535).nullable().optional(),
  envVars: envVarsSchema.optional(),
})

async function assertPortFree(hostPort: number | null | undefined, exceptProjectId?: string) {
  if (!hostPort) return
  if (RESERVED_PORTS.includes(hostPort)) throw conflict(`Port ${hostPort} is reserved. Choose another host port.`)
  const used = await prisma.project.findFirst({ where: { hostPort, NOT: exceptProjectId ? { id: exceptProjectId } : undefined } })
  if (used) throw conflict(`Host port ${hostPort} is already used by "${used.name}".`)
}

const deploySchema = z.object({
  environment: envEnum.optional(),
  simulateFailure: z.boolean().optional(),
})

const envUpdateSchema = z.object({ host: z.string().trim().min(1).max(200) })

router.get('/', asyncHandler(async (_req, res) => {
  const projects = await prisma.project.findMany({ include: projectInclude, orderBy: { createdAt: 'asc' } })
  res.json(projects.map(toProjectDto))
}))

router.get('/:id', asyncHandler(async (req, res) => {
  const project = await prisma.project.findUnique({ where: { id: req.params.id }, include: projectInclude })
  if (!project) throw notFound('Project')
  const [deployments, activity] = await Promise.all([
    prisma.deployment.findMany({ where: { projectId: project.id }, include: { project: { select: { name: true } } }, orderBy: { id: 'desc' }, take: 50 }),
    prisma.activity.findMany({ where: { projectId: project.id }, orderBy: { createdAt: 'desc' }, take: 10 }),
  ])
  res.json({
    project: toProjectDto(project),
    deployments: deployments.map(toDeploymentDto),
    activity: activity.map((a) => ({ id: `a-${a.id}`, text: a.text, createdAt: a.createdAt.toISOString() })),
  })
}))

router.post('/', canWrite, asyncHandler(async (req, res) => {
  const input = createSchema.parse(req.body)
  const baseId = slugify(input.name) || 'project'
  if (await prisma.project.findFirst({ where: { name: { equals: input.name, mode: 'insensitive' } } })) {
    throw conflict('A project with this name already exists.')
  }
  await assertPortFree(input.hostPort)
  let id = baseId
  for (let n = 2; await prisma.project.findUnique({ where: { id } }); n++) id = `${baseId}-${n}`

  const project = await prisma.project.create({
    data: {
      id,
      name: input.name,
      description: input.description || 'No description yet',
      repoUrl: input.repoUrl.replace(/^https?:\/\//, ''),
      branch: input.branch || 'main',
      environment: input.environment,
      containerPort: input.containerPort,
      hostPort: input.hostPort ?? null,
      environments: { create: (['DEVELOPMENT', 'STAGING', 'PRODUCTION'] as const).map((name) => ({ name })) },
      activity: { create: { text: `${req.user!.name} created the project` } },
    },
    include: projectInclude,
  })
  res.status(201).json(toProjectDto(project))
}))

router.patch('/:id', canWrite, asyncHandler(async (req, res) => {
  const data = updateSchema.parse(req.body)
  if (!(await prisma.project.findUnique({ where: { id: req.params.id } }))) throw notFound('Project')
  if (data.name && (await prisma.project.findFirst({ where: { name: { equals: data.name, mode: 'insensitive' }, NOT: { id: req.params.id } } }))) {
    throw conflict('A project with this name already exists.')
  }
  await assertPortFree(data.hostPort, req.params.id)
  const project = await prisma.project.update({
    where: { id: req.params.id },
    data: { ...data, ...(data.repoUrl ? { repoUrl: data.repoUrl.replace(/^https?:\/\//, '') } : {}) },
    include: projectInclude,
  })
  await prisma.activity.create({ data: { projectId: project.id, text: `${req.user!.name} updated project settings` } })
  res.json(toProjectDto(project))
}))

router.delete('/:id', adminOnly, asyncHandler(async (req, res) => {
  const project = await prisma.project.findUnique({ where: { id: req.params.id } })
  if (!project) throw notFound('Project')
  const active = await prisma.deployment.count({ where: { projectId: project.id, status: { in: ['QUEUED', 'RUNNING'] } } })
  if (active) throw conflict('A deployment is in progress. Wait for it to finish before deleting this project.')
  await prisma.project.delete({ where: { id: project.id } }) // cascades to deployments, logs, metrics, alerts
  res.status(204).end()
}))

router.get('/:id/environments', asyncHandler(async (req, res) => {
  const envs = await prisma.projectEnvironment.findMany({ where: { projectId: req.params.id }, orderBy: { name: 'asc' } })
  if (!envs.length && !(await prisma.project.findUnique({ where: { id: req.params.id } }))) throw notFound('Project')
  res.json(envs.map(toEnvironmentDto))
}))

router.patch('/:id/environments/:env', canWrite, asyncHandler(async (req, res) => {
  const name = envEnum.parse(req.params.env)
  const { host } = envUpdateSchema.parse(req.body)
  const row = await prisma.projectEnvironment.findUnique({ where: { projectId_name: { projectId: req.params.id, name } } })
  if (!row) throw notFound('Environment')
  res.json(toEnvironmentDto(await prisma.projectEnvironment.update({ where: { id: row.id }, data: { host } })))
}))

/** "Deploy now": creates a QUEUED deployment and starts the simulated pipeline. */
router.post('/:id/deploy', canWrite, asyncHandler(async (req, res) => {
  const body = deploySchema.parse(req.body ?? {})
  const project = await prisma.project.findUnique({ where: { id: req.params.id } })
  if (!project) throw notFound('Project')
  const dep = await createDeployment({
    projectId: project.id,
    environment: body.environment ?? project.environment,
    kind: 'DEPLOY',
    initiator: { id: req.user!.id, name: req.user!.name },
    simulateFailure: body.simulateFailure,
  })
  res.status(202).json(toDeploymentDto(dep))
}))

export default router
