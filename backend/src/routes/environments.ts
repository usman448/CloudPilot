import { Router } from 'express'
import { prisma } from '../db.js'
import { toEnvironmentDto } from '../services/mappers.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

/** All projects with their Development / Staging / Production environments. */
router.get('/', asyncHandler(async (_req, res) => {
  const projects = await prisma.project.findMany({ include: { environments: true }, orderBy: { createdAt: 'asc' } })
  const order = { DEVELOPMENT: 0, STAGING: 1, PRODUCTION: 2 }
  res.json(
    projects.map((p) => ({
      projectId: p.id,
      projectName: p.name,
      environments: [...p.environments].sort((a, b) => order[a.name] - order[b.name]).map(toEnvironmentDto),
    })),
  )
}))

export default router
