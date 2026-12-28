import type { NextFunction, Request, RequestHandler, Response } from 'express'
import type { Role } from '@prisma/client'
import { prisma } from '../db.js'
import { env } from '../config/env.js'
import { HttpError, forbidden } from '../utils/errors.js'
import { sha256 } from '../utils/misc.js'

export const SESSION_COOKIE = 'cp_session'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: Role
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser
    }
  }
}

export function cookieOptions(maxAgeMs?: number) {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: 'lax' as const,
    path: '/',
    ...(maxAgeMs ? { maxAge: maxAgeMs } : {}),
  }
}

/** Reads the session cookie, looks the session up (only a hash is stored) and attaches req.user. */
export const authenticate: RequestHandler = async (req, _res, next) => {
  try {
    const token: unknown = req.cookies?.[SESSION_COOKIE]
    if (typeof token !== 'string' || !token) throw new HttpError(401, 'Please sign in.')
    const session = await prisma.session.findUnique({
      where: { tokenHash: sha256(token) },
      include: { user: true },
    })
    if (!session || session.expiresAt < new Date() || session.user.status !== 'ACTIVE') {
      throw new HttpError(401, 'Your session has expired. Please sign in again.')
    }
    const { id, name, email, role } = session.user
    req.user = { id, name, email, role }
    next()
  } catch (err) {
    next(err)
  }
}

/** Role-based access control: allow only the listed roles. Use after `authenticate`. */
export const requireRole =
  (...roles: Role[]): RequestHandler =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(new HttpError(401, 'Please sign in.'))
    if (!roles.includes(req.user.role)) return next(forbidden())
    next()
  }

export const canWrite = requireRole('ADMIN', 'DEVELOPER')
export const adminOnly = requireRole('ADMIN')

/** CSRF defence in depth (on top of SameSite=Lax): browsers send Origin on state-changing requests. */
export const originCheck: RequestHandler = (req, _res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next()
  const origin = req.headers.origin
  if (origin && !env.corsOrigins.includes(origin)) return next(new HttpError(403, 'Origin not allowed.'))
  next()
}
