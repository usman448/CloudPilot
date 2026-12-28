import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db.js'
import { parseAlertId, toAlertDto } from '../services/mappers.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { notFound } from '../utils/errors.js'

const router = Router()

const query = z.object({
  read: z.enum(['true', 'false']).optional(),
  severity: z.string().transform((v) => v.toUpperCase()).pipe(z.enum(['CRITICAL', 'WARNING'])).optional(),
  limit: z.coerce.number().int().min(1).max(500).default(100),
})

router.get('/', asyncHandler(async (req, res) => {
  const q = query.parse(req.query)
  const rows = await prisma.alert.findMany({
    where: { read: q.read === undefined ? undefined : q.read === 'true', severity: q.severity },
    orderBy: { createdAt: 'desc' },
    take: q.limit,
  })
  res.json(rows.map(toAlertDto))
}))

// Read/unread is a personal-notification toggle, so every signed-in role may use it (documented in README).
router.post('/read-all', asyncHandler(async (_req, res) => {
  await prisma.alert.updateMany({ where: { read: false }, data: { read: true } })
  res.status(204).end()
}))

/** PATCH /alerts/:id/read  body: { read?: boolean }  (default true; send false to mark unread) */
router.patch('/:id/read', asyncHandler(async (req, res) => {
  const id = parseAlertId(req.params.id)
  const { read } = z.object({ read: z.boolean().optional().default(true) }).parse(req.body ?? {})
  if (!id || !(await prisma.alert.findUnique({ where: { id } }))) throw notFound('Alert')
  res.json(toAlertDto(await prisma.alert.update({ where: { id }, data: { read } })))
}))

export default router
