import { createApp } from './app.js'
import { prisma } from './db.js'
import { env } from './config/env.js'
import { mailConfigured } from './services/mailer.js'
import { startMetricsSimulator } from './services/monitoring.js'
import { recoverInterrupted } from './services/pipeline.js'

async function main() {
  await prisma.$connect()
  await recoverInterrupted()
  startMetricsSimulator()

  const server = createApp().listen(env.PORT, () => {
    console.log(`CloudPilot API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`)
    console.log(
      env.EXECUTOR === 'docker'
        ? 'Executor: DOCKER (real). Deployments run git clone + docker build + docker run on this machine.'
        : 'Executor: SIMULATED. Deployments and metrics are fake; set EXECUTOR=docker in .env for real ones.',
    )
  })

  console.log(mailConfigured() ? 'E-mail: EmailJS configured (invitations and password resets are really sent).' : 'E-mail: NOT configured. Links are only printed in this console. See backend/README.md -> Real e-mail.')

  const shutdown = () => {
    server.close(() => void prisma.$disconnect().finally(() => process.exit(0)))
  }
  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

main().catch((err) => {
  console.error('Failed to start:', err)
  process.exit(1)
})