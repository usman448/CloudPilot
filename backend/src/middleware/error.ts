import type { ErrorRequestHandler, RequestHandler } from 'express'
import { Prisma } from '@prisma/client'
import { ZodError } from 'zod'
import { HttpError } from '../utils/errors.js'

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ error: { message: 'Route not found.' } })
}

/** One consistent error shape: { error: { message, details? } } */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    const details = err.issues.map((i) => ({ path: i.path.join('.'), message: i.message }))
    const first = details[0]
    const message = first ? (first.path ? `${first.path}: ${first.message}` : first.message) : 'Validation failed.'
    return res.status(400).json({ error: { message, details } })
  }
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: { message: err.message, details: err.details } })
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') return res.status(409).json({ error: { message: 'That value already exists.' } })
    if (err.code === 'P2034') return res.status(409).json({ error: { message: 'Busy right now. Please try again.' } })
    if (err.code === 'P2025') return res.status(404).json({ error: { message: 'Not found.' } })
  }
  if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'Malformed JSON body.' } })
  }
  console.error(err)
  res.status(500).json({ error: { message: 'Something went wrong on the server.' } })
}
