import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db.js'
import { adminOnly } from '../middleware/auth.js'
import { toMemberDto } from '../services/mappers.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError, conflict, notFound } from '../utils/errors.js'
import { label, randomToken, sha256 } from '../utils/misc.js'
import { inviteMail, sendMail } from '../services/mailer.js'

const router = Router()

const roleEnum = z.string().transform((v) => v.toUpperCase()).pipe(z.enum(['ADMIN', 'DEVELOPER', 'VIEWER']))

const inviteSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  role: roleEnum,
})

router.get('/', asyncHandler(async (_req, res) => {
  const users = await prisma.user.findMany({ orderBy: { createdAt: 'asc' } })
  res.json(users.map(toMemberDto))
}))

/** Creates an INVITED member and e-mails the invite link (EmailJS). If e-mail is not configured the link is logged in development. */
router.post('/invitations', adminOnly, asyncHandler(async (req, res) => {
  const input = inviteSchema.parse(req.body)
  if (await prisma.user.findUnique({ where: { email: input.email } })) {
    throw conflict('Someone with this e-mail is already in the workspace.')
  }
  const token = randomToken()
  const user = await prisma.user.create({
    data: {
      name: input.name, email: input.email, role: input.role, status: 'INVITED',
      inviteTokenHash: sha256(token), inviteExpiresAt: new Date(Date.now() + 7 * 86400_000),
    },
  })
  const mail = await sendMail(inviteMail(user, req.user!.name, label(user.role), token))
  res.status(201).json({ ...toMemberDto(user), emailSent: mail.sent, emailError: mail.error ?? null })
}))

/** New link for a member who is still INVITED (the old link stops working). */
router.post('/:id/resend-invite', adminOnly, asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.params.id } })
  if (!user) throw notFound('Member')
  if (user.status !== 'INVITED') throw conflict('This member has already accepted the invitation.')
  const token = randomToken()
  await prisma.user.update({ where: { id: user.id }, data: { inviteTokenHash: sha256(token), inviteExpiresAt: new Date(Date.now() + 7 * 86400_000) } })
  const mail = await sendMail(inviteMail(user, req.user!.name, label(user.role), token))
  res.json({ ...toMemberDto(user), emailSent: mail.sent, emailError: mail.error ?? null })
}))

router.patch('/:id', adminOnly, asyncHandler(async (req, res) => {
  const { role } = z.object({ role: roleEnum }).parse(req.body)
  const updated = await prisma.$transaction(async (tx) => {
    const target = await tx.user.findUnique({ where: { id: req.params.id } })
    if (!target) throw notFound('Member')
    if (target.role === 'ADMIN' && role !== 'ADMIN') {
      const admins = await tx.user.count({ where: { role: 'ADMIN' } })
      if (admins <= 1) throw conflict('A workspace needs at least one Admin. Make someone else an Admin first.')
    }
    return tx.user.update({ where: { id: target.id }, data: { role } })
  })
  res.json(toMemberDto(updated))
}))

router.delete('/:id', adminOnly, asyncHandler(async (req, res) => {
  if (req.params.id === req.user!.id) throw new HttpError(400, "You can't remove yourself.")
  await prisma.$transaction(async (tx) => {
    const target = await tx.user.findUnique({ where: { id: req.params.id } })
    if (!target) throw notFound('Member')
    if (target.role === 'ADMIN' && (await tx.user.count({ where: { role: 'ADMIN' } })) <= 1) {
      throw conflict('A workspace needs at least one Admin.')
    }
    await tx.user.delete({ where: { id: target.id } })
  })
  res.status(204).end()
}))

export default router
