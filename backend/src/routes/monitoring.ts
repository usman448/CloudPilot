import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db.js'
import { env } from '../config/env.js'
import { getSnapshot, sampleOnce } from '../services/monitoring.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { notFound } from '../utils/errors.js'
import { envEnum } from './projects.js'

const router = Router()

const query = z.object({ projectId: z.string().optional(), environment: envEnum.optional() })

async function resolveTarget(q: z.infer<typeof query>) {
  const project = q.projectId
    ? await prisma.project.findUnique({ where: { id: q.projectId } })
    : await prisma.project.findFirst({ orderBy: { createdAt: 'asc' } })
  if (!project) throw notFound('Project')
  return { projectId: project.id, environment: q.environment ?? project.environment }
}

router.get('/', asyncHandler(async (req, res) => {
  const { projectId, environment } = await resolveTarget(query.parse(req.query))
  const snap = await getSnapshot(projectId, environment)
  if (!snap) throw notFound('Environment')
  res.json({ ...snap, source: env.EXECUTOR })
}))

/** "Refresh": records a fresh sample (real docker stats, or simulated when EXECUTOR=simulated) (throttled to one per 10 s) and returns the snapshot. */
router.post('/refresh', asyncHandler(async (req, res) => {
  const { projectId, environment } = await resolveTarget(query.parse(req.query))
  await sampleOnce(projectId, environment, 10_000)
  const snap = await getSnapshot(projectId, environment)
  if (!snap) throw notFound('Environment')
  res.json({ ...snap, source: env.EXECUTOR })
}))

const historyQuery = query.extend({ hours: z.coerce.number().min(1).max(168).default(6) })

/** Raw historical samples for charts / exports. */
router.get('/history', asyncHandler(async (req, res) => {
  const q = historyQuery.parse(req.query)
  const { projectId, environment } = await resolveTarget(q)
  const rows = await prisma.metricSample.findMany({
    where: { projectId, environment, createdAt: { gte: new Date(Date.now() - q.hours * 3600_000) } },
    orderBy: { createdAt: 'asc' },
    take: 2000,
  })
  res.json(rows.map((r) => ({ at: r.createdAt.toISOString(), cpu: r.cpu, memory: r.memory, disk: r.disk, responseMs: r.responseMs, healthy: r.healthy })))
}))

export default router
