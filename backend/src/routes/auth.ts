import { Router } from 'express'
import bcrypt from 'bcryptjs'
import rateLimit from 'express-rate-limit'
import { z } from 'zod'
import { prisma } from '../db.js'
import { env } from '../config/env.js'
import { SESSION_COOKIE, authenticate, cookieOptions } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { HttpError } from '../utils/errors.js'
import { randomToken, sha256, label } from '../utils/misc.js'
import { resetMail, sendMail } from '../services/mailer.js'

const router = Router()

// Constant-cost comparison even when the user doesn't exist (prevents account enumeration by timing).
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12)

// One limiter per endpoint group. (A single shared limiter would let forgot-password clicks lock people out of login.)
const makeLimiter = (limit: number, message: string) =>
  rateLimit({ windowMs: 15 * 60 * 1000, limit, standardHeaders: true, legacyHeaders: false, message: { error: { message } } })
const loginLimiter = makeLimiter(20, 'Too many sign-in attempts. Try again in a few minutes.')
const signupLimiter = makeLimiter(10, 'Too many sign-up attempts from this network. Try again later.')
const tokenLimiter = makeLimiter(20, 'Too many attempts. Try again in a few minutes.')

/**
 * Password rules shared by sign-up, invite and reset.
 * max 72: bcrypt silently ignores everything after 72 bytes, so a longer limit would be a lie.
 */
const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .max(72, 'Password can be at most 72 characters.')
  .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), 'Password needs at least one letter and one number.')

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.').max(200),
  remember: z.boolean().optional().default(true),
})

const publicUser = (u: { id: string; name: string; email: string; role: string }) => ({
  id: u.id, name: u.name, email: u.email, role: label(u.role),
})

async function startSession(res: import('express').Response, userId: string, remember: boolean) {
  const token = randomToken()
  const ttlMs = remember ? env.REMEMBER_TTL_DAYS * 86400_000 : env.SESSION_TTL_HOURS * 3600_000
  await prisma.session.create({ data: { userId, tokenHash: sha256(token), expiresAt: new Date(Date.now() + ttlMs) } })
  // "Remember me" off -> a browser-session cookie (no maxAge); the server-side expiry still applies.
  res.cookie(SESSION_COOKIE, token, cookieOptions(remember ? ttlMs : undefined))
}

router.post('/login', loginLimiter, asyncHandler(async (req, res) => {
  const { email, password, remember } = loginSchema.parse(req.body)
  const user = await prisma.user.findUnique({ where: { email } })
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH)
  if (!user || !user.passwordHash || !ok || user.status !== 'ACTIVE') {
    throw new HttpError(401, 'Invalid email or password.')
  }
  await prisma.session.deleteMany({ where: { expiresAt: { lt: new Date() } } }) // housekeeping
  await startSession(res, user.id, remember)
  res.json({ user: publicUser(user) })
}))

/** Tells the login page whether to show the "Create account" link. Public, reveals nothing sensitive. */
router.get('/config', (_req, res) => {
  res.json({ signupEnabled: env.ALLOW_SIGNUP })
})

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  password: passwordSchema,
})

/**
 * Self-service sign-up. The very first account becomes the workspace Admin (so a fresh install is never locked).
 * Everyone after that starts as a Viewer, a role that can only read, until an Admin promotes them in Team.
 */
router.post('/register', signupLimiter, asyncHandler(async (req, res) => {
  if (!env.ALLOW_SIGNUP) throw new HttpError(403, 'Sign-up is turned off. Ask a workspace Admin to invite you.')
  const { name, email, password } = registerSchema.parse(req.body)

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    throw new HttpError(
      409,
      existing.status === 'INVITED'
        ? 'You already have an invitation. Open the link from your invitation e-mail to set your password.'
        : 'An account with this e-mail already exists. Try signing in instead.',
    )
  }

  const passwordHash = await bcrypt.hash(password, 12)
  // Serializable transaction so two simultaneous "first" sign-ups cannot both become Admin.
  const user = await prisma.$transaction(
    async (tx) => {
      const isFirst = (await tx.user.count()) === 0
      return tx.user.create({ data: { name, email, passwordHash, role: isFirst ? 'ADMIN' : 'VIEWER', status: 'ACTIVE' } })
    },
    { isolationLevel: 'Serializable' },
  )
  await startSession(res, user.id, true)
  res.status(201).json({ user: publicUser(user) })
}))

router.post('/logout', asyncHandler(async (req, res) => {
  const token: unknown = req.cookies?.[SESSION_COOKIE]
  if (typeof token === 'string' && token) await prisma.session.deleteMany({ where: { tokenHash: sha256(token) } })
  res.clearCookie(SESSION_COOKIE, cookieOptions())
  res.status(204).end()
}))

router.get('/me', authenticate, (req, res) => {
  res.json({ user: publicUser(req.user!) })
})

const acceptSchema = z.object({
  token: z.string().min(10).max(200),
  password: passwordSchema,
})

/** Invited member sets their password and is signed in. (The invite link would normally be e-mailed.) */
router.post('/accept-invite', tokenLimiter, asyncHandler(async (req, res) => {
  const { token, password } = acceptSchema.parse(req.body)
  const user = await prisma.user.findUnique({ where: { inviteTokenHash: sha256(token) } })
  if (!user || user.status !== 'INVITED' || !user.inviteExpiresAt || user.inviteExpiresAt < new Date()) {
    throw new HttpError(400, 'This invitation is invalid or has expired.')
  }
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(password, 12), status: 'ACTIVE', inviteTokenHash: null, inviteExpiresAt: null },
  })
  await startSession(res, updated.id, true)
  res.json({ user: publicUser(updated) })
}))

const forgotSchema = z.object({ email: z.string().trim().toLowerCase().email('Enter a valid email address.') })

/** Always answers the same way, so nobody can use it to find out which e-mails have accounts. */
router.post('/forgot-password', tokenLimiter, asyncHandler(async (req, res) => {
  const { email } = forgotSchema.parse(req.body)
  const user = await prisma.user.findUnique({ where: { email } })
  if (user && user.status === 'ACTIVE') {
    const token = randomToken()
    await prisma.user.update({
      where: { id: user.id },
      data: { resetTokenHash: sha256(token), resetExpiresAt: new Date(Date.now() + 3600_000) },
    })
    await sendMail(resetMail(user, token)) // failure is logged inside, never revealed to the caller
  }
  res.json({ message: 'If an account exists for that e-mail, a reset link has been sent.' })
}))

router.post('/reset-password', tokenLimiter, asyncHandler(async (req, res) => {
  const { token, password } = acceptSchema.parse(req.body)
  const user = await prisma.user.findUnique({ where: { resetTokenHash: sha256(token) } })
  if (!user || !user.resetExpiresAt || user.resetExpiresAt < new Date()) {
    throw new HttpError(400, 'This reset link is invalid or has expired.')
  }
  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await bcrypt.hash(password, 12), resetTokenHash: null, resetExpiresAt: null },
    }),
    prisma.session.deleteMany({ where: { userId: user.id } }), // sign out everywhere
  ])
  res.json({ message: 'Password updated. You can sign in now.' })
}))

export default router
