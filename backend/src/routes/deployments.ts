import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db.js'
import { canWrite } from '../middleware/auth.js'
import { createDeployment, findRollbackTarget } from '../services/pipeline.js'
import { parseDeploymentId, toDeploymentDto, toLogDto, toStepDto } from '../services/mappers.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { conflict, notFound } from '../utils/errors.js'
import { envEnum } from './projects.js'

const router = Router()

const listQuery = z.object({
  projectId: z.string().optional(),
  environment: envEnum.optional(),
  status: z.string().transform((v) => v.toUpperCase()).pipe(z.enum(['QUEUED', 'RUNNING', 'SUCCESSFUL', 'FAILED'])).optional(),
  limit: z.coerce.number().int().min(1).max(500).default(200),
})

const createSchema = z.object({
  projectId: z.string().min(1),
  environment: envEnum.optional(),
  simulateFailure: z.boolean().optional(),
})

router.get('/', asyncHandler(async (req, res) => {
  const q = listQuery.parse(req.query)
  const rows = await prisma.deployment.findMany({
    where: { projectId: q.projectId, environment: q.environment, status: q.status },
    include: { project: { select: { name: true } } },
    orderBy: { id: 'desc' },
    take: q.limit,
  })
  res.json(rows.map(toDeploymentDto))
}))

router.get('/:id', asyncHandler(async (req, res) => {
  const id = parseDeploymentId(req.params.id)
  const dep = id && (await prisma.deployment.findUnique({
    where: { id },
    include: { project: { select: { name: true } }, steps: { orderBy: { position: 'asc' } }, logs: { orderBy: { id: 'asc' } } },
  }))
  if (!dep) throw notFound('Deployment')
  res.json({
    deployment: toDeploymentDto(dep),
    steps: dep.steps.map(toStepDto),
    logs: dep.logs.map((l) => toLogDto(l)),
  })
}))

router.post('/', canWrite, asyncHandler(async (req, res) => {
  const body = createSchema.parse(req.body)
  const project = await prisma.project.findUnique({ where: { id: body.projectId } })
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

/** Rollback = a NEW deployment that restores the previous successful release. History is preserved. */
router.post('/:id/rollback', canWrite, asyncHandler(async (req, res) => {
  const id = parseDeploymentId(req.params.id)
  const target = id && (await prisma.deployment.findUnique({ where: { id } }))
  if (!target) throw notFound('Deployment')
  if (target.status === 'QUEUED') throw conflict('This deployment has not released anything yet, so there is nothing to roll back.')
  if (target.status === 'RUNNING') throw conflict('Wait for this deployment to finish before rolling it back.')

  const restore = await findRollbackTarget(target)
  if (!restore) throw conflict('There is no earlier successful deployment in this environment to roll back to.')

  const dep = await createDeployment({
    projectId: target.projectId,
    environment: target.environment,
    kind: 'ROLLBACK',
    initiator: { id: req.user!.id, name: req.user!.name },
    rollbackTo: restore,
  })
  res.status(202).json(toDeploymentDto(dep))
}))

export default router
