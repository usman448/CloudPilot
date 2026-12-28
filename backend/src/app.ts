import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { prisma } from './db.js'
import { env } from './config/env.js'
import { authenticate, originCheck } from './middleware/auth.js'
import { errorHandler, notFoundHandler } from './middleware/error.js'
import { asyncHandler } from './utils/asyncHandler.js'
import alerts from './routes/alerts.js'
import auth from './routes/auth.js'
import dashboard from './routes/dashboard.js'
import deployments from './routes/deployments.js'
import environments from './routes/environments.js'
import logs from './routes/logs.js'
import monitoring from './routes/monitoring.js'
import projects from './routes/projects.js'
import settings from './routes/settings.js'
import team from './routes/team.js'

export function createApp() {
  const app = express()
  if (env.TRUST_PROXY) app.set('trust proxy', 1)
  app.disable('x-powered-by')
  app.use(helmet())
  app.use(cors({ origin: env.corsOrigins, credentials: true }))
  app.use(express.json({ limit: '100kb' }))
  app.use(cookieParser())
  app.use(originCheck)

  app.get('/api/health', asyncHandler(async (_req, res) => {
    await prisma.$queryRaw`SELECT 1`
    res.json({ status: 'ok' })
  }))

  app.use('/api/auth', auth)

  // Everything below needs a valid session; write routes add role checks (canWrite / adminOnly).
  app.use('/api', authenticate)
  app.use('/api/projects', projects)
  app.use('/api/environments', environments)
  app.use('/api/deployments', deployments)
  app.use('/api/dashboard', dashboard)
  app.use('/api/monitoring', monitoring)
  app.use('/api/logs', logs)
  app.use('/api/alerts', alerts)
  app.use('/api/team', team)
  app.use('/api/settings', settings)

  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}
