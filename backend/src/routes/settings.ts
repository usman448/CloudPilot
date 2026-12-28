import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db.js'
import { adminOnly } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

const schema = z.object({
  workspaceName: z.string().trim().min(1, 'Workspace name is required.').max(80),
  githubOrg: z.string().trim().max(80),
  awsRegion: z.string().trim().regex(/^[a-z]{2}(-[a-z]+)+-\d$/, 'Enter a valid AWS region, e.g. ap-south-1.'),
  dockerRegistry: z.string().trim().max(200),
  autoRollback: z.boolean(),
  requireTwoFactor: z.boolean(),
})

// Only non-secret workspace settings live here. Real credentials (AWS keys, GitHub tokens) belong in
// server environment variables / a secrets manager and are never returned to the browser.
const pick = ({ workspaceName, githubOrg, awsRegion, dockerRegistry, autoRollback, requireTwoFactor }: z.infer<typeof schema>) =>
  ({ workspaceName, githubOrg, awsRegion, dockerRegistry, autoRollback, requireTwoFactor })

router.get('/', asyncHandler(async (_req, res) => {
  const row = await prisma.workspaceSettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } })
  res.json(pick(row))
}))

router.put('/', adminOnly, asyncHandler(async (req, res) => {
  const data = schema.parse(req.body)
  const row = await prisma.workspaceSettings.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } })
  res.json(pick(row))
}))

export default router
