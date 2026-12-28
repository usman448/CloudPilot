import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db.js'
import { toLogDto } from '../services/mappers.js'
import { parseDeploymentId } from '../services/mappers.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { envEnum } from './projects.js'

const router = Router()

const query = z.object({
  projectId: z.string().optional(),
  environment: envEnum.optional(),
  deploymentId: z.string().optional(),
  level: z.enum(['INFO', 'WARN', 'ERROR']).optional(),
  q: z.string().trim().max(200).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  limit: z.coerce.number().int().min(1).max(1000).default(500),
})

/** Persistent logs, newest first. Filters: project, environment, deployment, level, text search, date range. */
router.get('/', asyncHandler(async (req, res) => {
  const q = query.parse(req.query)
  const deploymentId = q.deploymentId ? parseDeploymentId(q.deploymentId) : undefined
  const rows = await prisma.logEntry.findMany({
    where: {
      projectId: q.projectId,
      environment: q.environment,
      deploymentId: q.deploymentId ? (deploymentId ?? -1) : undefined,
      level: q.level,
      message: q.q ? { contains: q.q, mode: 'insensitive' } : undefined,
      createdAt: { gte: q.from, lte: q.to },
    },
    include: { project: { select: { name: true } } },
    orderBy: { id: 'desc' },
    take: q.limit,
  })
  res.json(rows.map(toLogDto))
}))

export default router
