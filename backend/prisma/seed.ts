/**
 * Demo seed. Wipes ALL data and recreates a realistic workspace.
 * Demo passwords below are for local development only. The seed refuses to run in production.
 */
import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { Prisma, PrismaClient } from '@prisma/client'
import type { DeploymentStatus, Environment, LogLevel } from '@prisma/client'

const prisma = new PrismaClient()

if (process.env.NODE_ENV === 'production' && process.env.ALLOW_DEMO_SEED !== 'true') {
  console.error('Refusing to seed in production (set ALLOW_DEMO_SEED=true to override).')
  process.exit(1)
}

const MIN = 60_000, HOUR = 3_600_000, DAY = 86_400_000
const now = Date.now()
const ago = (ms: number) => new Date(now - ms)
const rand = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a
const hex = (n: number) => Array.from({ length: n }, () => rand(0, 15).toString(16)).join('')

const STEPS = ['Code Checkout', 'Install Dependencies', 'Run Tests', 'Build Application', 'Build Docker Image', 'Push Image to Registry', 'Deploy to Server', 'Health Check']
const STEP_SECONDS = [4, 38, 72, 52, 64, 21, 47, 30]

const USERS = [
  { name: 'Usman Khan', email: 'usman@company.com', role: 'ADMIN', password: 'Admin@12345', status: 'ACTIVE' },
  { name: 'Sara Khan', email: 'sara@company.com', role: 'DEVELOPER', password: 'Developer@12345', status: 'ACTIVE' },
  { name: 'Ali Raza', email: 'ali@company.com', role: 'DEVELOPER', password: 'Developer@12345', status: 'ACTIVE' },
  { name: 'Maryam Ahmed', email: 'viewer@company.com', role: 'VIEWER', password: 'Viewer@12345', status: 'ACTIVE' },
  { name: 'Hina Malik', email: 'hina@company.com', role: 'VIEWER', password: null, status: 'INVITED' },
] as const

interface ProjectSeed {
  id: string; name: string; description: string; repoUrl: string; branch: string; environment: Environment
  workflow: string; healthEndpoint: string
  hosts: Record<Environment, string>
  image: string; major: number; minor: number
  unhealthyEnv?: Environment
  deployedEnvs: Environment[]
}

const PROJECTS: ProjectSeed[] = [
  { id: 'cloud-api', name: 'Cloud API', description: 'REST backend for the core platform', repoUrl: 'github.com/company/cloud-api', branch: 'main', environment: 'PRODUCTION', workflow: 'deploy.yml', healthEndpoint: '/api/health',
    hosts: { PRODUCTION: 'ec2-3-110-24-8.aws', DEVELOPMENT: 'ec2-13-232-9-71.aws', STAGING: 'ec2-65-2-31-17.aws' }, image: 'cloud-api', major: 1, minor: 7, deployedEnvs: ['PRODUCTION', 'DEVELOPMENT'] },
  { id: 'ecommerce', name: 'E-Commerce Platform', description: 'Storefront, cart and checkout services', repoUrl: 'github.com/company/ecommerce', branch: 'release', environment: 'PRODUCTION', workflow: 'deploy.yml', healthEndpoint: '/health',
    hosts: { PRODUCTION: 'ec2-52-66-120-14.aws', DEVELOPMENT: 'ec2-13-126-77-203.aws', STAGING: 'ec2-43-205-11-90.aws' }, image: 'ecommerce', major: 3, minor: 0, deployedEnvs: ['PRODUCTION', 'DEVELOPMENT'] },
  { id: 'portfolio', name: 'Portfolio Website', description: 'Static marketing and portfolio site', repoUrl: 'github.com/company/portfolio', branch: 'main', environment: 'DEVELOPMENT', workflow: 'pages.yml', healthEndpoint: '/healthz',
    hosts: { PRODUCTION: 'ec2-65-0-14-209.aws', DEVELOPMENT: 'ec2-3-108-52-61.aws', STAGING: 'ec2-15-206-44-8.aws' }, image: 'portfolio', major: 2, minor: 0, deployedEnvs: ['DEVELOPMENT', 'PRODUCTION'] },
  { id: 'task-manager', name: 'Task Management App', description: 'Team tasks and sprint boards', repoUrl: 'github.com/company/task-manager', branch: 'develop', environment: 'DEVELOPMENT', workflow: 'ci-cd.yml', healthEndpoint: '/api/health',
    hosts: { PRODUCTION: 'ec2-43-204-18-90.aws', DEVELOPMENT: 'ec2-13-233-61-142.aws', STAGING: 'ec2-13-201-9-30.aws' }, image: 'task-app', major: 0, minor: 8, unhealthyEnv: 'DEVELOPMENT', deployedEnvs: ['DEVELOPMENT'] },
]

interface DepSeed {
  id: number; projectId: string; env: Environment; tag: string; commit: string; prev: string
  status: DeploymentStatus; by: string; at: number // ms ago
  rollbackToId?: number
}

function buildDeployments(): DepSeed[] {
  const named: DepSeed[] = [
    { id: 2841, projectId: 'cloud-api', env: 'PRODUCTION', tag: 'cloud-api:v1.8.4', commit: 'a3f9c21', prev: 'cloud-api:v1.8.3', status: 'SUCCESSFUL', by: 'Sara Khan', at: 2 * MIN },
    { id: 2840, projectId: 'ecommerce', env: 'PRODUCTION', tag: 'ecommerce:v3.2.0', commit: '7bd01e4', prev: 'ecommerce:v3.1.9', status: 'SUCCESSFUL', by: 'Ali Raza', at: 6 * MIN },
    { id: 2839, projectId: 'task-manager', env: 'DEVELOPMENT', tag: 'task-app:v0.9.7', commit: 'c4e88a0', prev: 'task-app:v0.9.6', status: 'FAILED', by: 'Usman Khan', at: 41 * MIN },
    { id: 2838, projectId: 'portfolio', env: 'DEVELOPMENT', tag: 'portfolio:v2.1.1', commit: '1f2a9d3', prev: 'portfolio:v2.1.0', status: 'SUCCESSFUL', by: 'Sara Khan', at: 2 * HOUR },
    { id: 2837, projectId: 'cloud-api', env: 'PRODUCTION', tag: 'cloud-api:v1.8.3', commit: 'e90b7f6', prev: 'cloud-api:v1.8.2', status: 'SUCCESSFUL', by: 'Ali Raza', at: 3 * HOUR },
    { id: 2836, projectId: 'ecommerce', env: 'PRODUCTION', tag: 'ecommerce:v3.1.9', commit: '58ac3b1', prev: 'ecommerce:v3.1.8', status: 'SUCCESSFUL', by: 'Usman Khan', at: 26 * HOUR },
    { id: 2831, projectId: 'ecommerce', env: 'PRODUCTION', tag: 'ecommerce:v3.1.8', commit: '9d41c7e', prev: 'ecommerce:v3.1.7', status: 'FAILED', by: 'Ali Raza', at: 30 * HOUR },
    { id: 2822, projectId: 'cloud-api', env: 'PRODUCTION', tag: 'cloud-api:v1.8.2', commit: '8c1d0ab', prev: 'cloud-api:v1.8.1', status: 'SUCCESSFUL', by: 'Sara Khan', at: 3 * DAY },
    { id: 2815, projectId: 'cloud-api', env: 'PRODUCTION', tag: 'cloud-api:v1.8.1', commit: '2e7f5d9', prev: 'cloud-api:v1.8.0', status: 'FAILED', by: 'Ali Raza', at: 8 * DAY },
    { id: 2800, projectId: 'cloud-api', env: 'PRODUCTION', tag: 'cloud-api:v1.8.0', commit: '6a0b3c8', prev: 'cloud-api:v1.7.9', status: 'SUCCESSFUL', by: 'Sara Khan', at: 10 * DAY },
    { id: 2795, projectId: 'task-manager', env: 'DEVELOPMENT', tag: 'task-app:v0.9.6', commit: 'b71e0d4', prev: 'task-app:v0.9.5', status: 'SUCCESSFUL', by: 'Usman Khan', at: 2 * DAY },
    { id: 2790, projectId: 'task-manager', env: 'DEVELOPMENT', tag: 'task-app:v0.9.5', commit: '3c9aa12', prev: 'task-app:v0.9.4', status: 'SUCCESSFUL', by: 'Ali Raza', at: 5 * DAY },
  ]
  // Filler history over the last 14 days so the dashboard charts have real numbers.
  const people = ['Sara Khan', 'Ali Raza', 'Usman Khan']
  const filler: DepSeed[] = []
  let id = 2700
  const counters: Record<string, number> = {}
  for (let day = 13; day >= 0; day--) {
    for (const p of PROJECTS) {
      if (Math.random() < 0.55) continue
      const env = p.deployedEnvs[rand(0, p.deployedEnvs.length - 1)]
      const key = `${p.id}:${env}`
      counters[key] = (counters[key] ?? 0) + 1
      const n = counters[key]
      const failed = Math.random() < 0.08
      filler.push({
        id: id++, projectId: p.id, env, tag: `${p.image}:v${p.major}.${p.minor}.${n}`, commit: hex(7),
        prev: `${p.image}:v${p.major}.${p.minor}.${n - 1}`, status: failed ? 'FAILED' : 'SUCCESSFUL',
        by: people[rand(0, 2)], at: day * DAY + rand(1, 20) * HOUR + rand(0, 59) * MIN,
      })
    }
  }
  return [...named, ...filler].sort((a, b) => a.id - b.id)
}

async function main() {
  // Clean slate (children first).
  for (const m of ['logEntry', 'metricSample', 'deploymentStep', 'deployment', 'alert', 'activity', 'projectEnvironment', 'project', 'session', 'user', 'workspaceSettings'] as const) {
    await (prisma[m] as unknown as { deleteMany: () => Promise<unknown> }).deleteMany()
  }

  await prisma.workspaceSettings.create({ data: { id: 1 } })

  const userIds: Record<string, string> = {}
  for (const u of USERS) {
    const row = await prisma.user.create({
      data: { name: u.name, email: u.email, role: u.role, status: u.status, passwordHash: u.password ? await bcrypt.hash(u.password, 12) : null, createdAt: ago(60 * DAY) },
    })
    userIds[u.name] = row.id
  }

  const projectCreated = [45, 40, 30, 20]
  for (const [i, p] of PROJECTS.entries()) {
    await prisma.project.create({
      data: {
        id: p.id, name: p.name, description: p.description, repoUrl: p.repoUrl, branch: p.branch, environment: p.environment,
        workflow: p.workflow, healthEndpoint: p.healthEndpoint, createdAt: ago(projectCreated[i] * DAY),
        environments: {
          create: (['DEVELOPMENT', 'STAGING', 'PRODUCTION'] as const).map((name) => ({
            name, host: p.hosts[name], health: p.unhealthyEnv === name ? 'UNHEALTHY' : 'HEALTHY',
          })),
        },
      },
    })
  }

  // Deployments + steps + logs
  const deps = buildDeployments()
  const stepRows: Prisma.DeploymentStepCreateManyInput[] = []
  const logRows: Prisma.LogEntryCreateManyInput[] = []
  const projectName = Object.fromEntries(PROJECTS.map((p) => [p.id, p]))

  await prisma.deployment.createMany({
    data: deps.map((d) => ({
      id: d.id, projectId: d.projectId, environment: d.env, kind: 'DEPLOY' as const, commit: d.commit, imageTag: d.tag, previousImageTag: d.prev,
      status: d.status, initiatedById: userIds[d.by] ?? null, initiatedByName: d.by, createdAt: ago(d.at),
      startedAt: ago(d.at - 5_000), finishedAt: ago(Math.max(0, d.at - 5 * MIN)),
    })),
  })

  for (const d of deps) {
    const p = projectName[d.projectId]
    const failed = d.status === 'FAILED'
    let t = now - d.at + 5_000
    STEPS.forEach((name, position) => {
      const isFail = failed && position === 7
      const skip = failed && position > 7
      stepRows.push({
        deploymentId: d.id, position, name, state: isFail ? 'FAILED' : skip ? 'PENDING' : 'SUCCESS',
        durationMs: STEP_SECONDS[position] * 1000, startedAt: new Date(t), finishedAt: new Date(t + STEP_SECONDS[position] * 1000),
      })
      t += STEP_SECONDS[position] * 1000
    })
    const short = d.env === 'PRODUCTION' ? 'prod' : d.env === 'STAGING' ? 'staging' : 'dev'
    const base = Math.min(now - 90_000, now - d.at + 4 * MIN)
    const line = (offsetS: number, level: LogLevel, message: string, accent = false) =>
      logRows.push({ projectId: d.projectId, deploymentId: d.id, environment: d.env, level, message, accent, createdAt: new Date(base + offsetS * 1000) })
    line(-200, 'INFO', `Tests passed · 142 of 142`)
    line(-150, 'INFO', `Docker build completed in 64s`)
    line(-30, 'INFO', `Pushing image ${d.tag}`)
    line(0, 'INFO', `Deploying ${d.tag} to AWS EC2 (${short})`, true)
    line(47, 'INFO', 'Container started on port 3000')
    if (failed) {
      line(51, 'INFO', `GET ${p.healthEndpoint} → 503`, true)
      line(66, 'WARN', 'Retry 2/3 · no healthy response')
      line(77, 'ERROR', 'Health check failed after 30s')
      line(78, 'ERROR', 'Deployment marked as failed')
    } else {
      line(51, 'INFO', `GET ${p.healthEndpoint} → 200`)
      line(58, 'INFO', `Health check passed · ${d.tag} is live`)
    }
  }
  await prisma.deploymentStep.createMany({ data: stepRows })
  await prisma.logEntry.createMany({ data: logRows })

  // Which image is live in each environment = its latest successful deployment.
  for (const p of PROJECTS) {
    for (const env of p.deployedEnvs) {
      const live = [...deps].reverse().find((d) => d.projectId === p.id && d.env === env && d.status === 'SUCCESSFUL')
      if (live) {
        await prisma.projectEnvironment.update({ where: { projectId_name: { projectId: p.id, name: env } }, data: { currentImageTag: live.tag, responseMs: 150 + rand(0, 80) } })
      }
    }
  }

  // 24h of metric samples, one per minute, for every deployed environment.
  for (const p of PROJECTS) {
    for (const env of p.deployedEnvs) {
      const unhealthy = p.unhealthyEnv === env
      let cpu = 42, memory = 60, disk = 52, resp = 182
      const rows: Prisma.MetricSampleCreateManyInput[] = []
      let ok = 0
      for (let m = 1440; m >= 0; m--) {
        cpu = Math.min(95, Math.max(8, cpu + rand(-8, 8))); memory = Math.min(92, Math.max(25, memory + rand(-3, 3)))
        disk = Math.min(80, Math.max(40, disk + rand(-1, 1))); resp = Math.min(420, Math.max(70, resp + rand(-20, 20)))
        const healthy = unhealthy ? m > 44 : !(p.id === 'cloud-api' && env === 'PRODUCTION' && (m === 42 || m === 43))
        if (healthy) ok++
        rows.push({ projectId: p.id, environment: env, cpu, memory, disk, responseMs: healthy ? resp : 0, healthy, createdAt: ago(m * MIN) })
      }
      await prisma.metricSample.createMany({ data: rows })
      await prisma.projectEnvironment.update({
        where: { projectId_name: { projectId: p.id, name: env } },
        data: { uptimePercent: Math.round((ok / rows.length) * 10000) / 100, responseMs: unhealthy ? 0 : resp },
      })
    }
  }

  await prisma.alert.createMany({
    data: [
      { projectId: 'task-manager', title: 'Deployment failed', source: 'Task Management App · dep-2839', severity: 'CRITICAL', read: false, createdAt: ago(41 * MIN) },
      { projectId: 'task-manager', title: 'Application unhealthy', source: 'Task Management App · /api/health', severity: 'CRITICAL', read: false, createdAt: ago(44 * MIN) },
      { projectId: 'cloud-api', title: 'High CPU usage', source: 'Cloud API · Production', severity: 'WARNING', read: true, createdAt: ago(3 * HOUR) },
      { projectId: 'ecommerce', title: 'Deployment failed', source: 'E-Commerce Platform · dep-2831', severity: 'CRITICAL', read: true, createdAt: ago(30 * HOUR) },
    ],
  })

  await prisma.activity.createMany({
    data: [
      { projectId: 'cloud-api', text: 'Sara deployed v1.8.4', createdAt: ago(2 * MIN) },
      { projectId: 'cloud-api', text: 'Ali changed branch rules', createdAt: ago(26 * HOUR) },
      { projectId: 'cloud-api', text: 'Health check updated', createdAt: ago(3 * DAY) },
      { projectId: 'ecommerce', text: 'Ali deployed v3.2.0', createdAt: ago(6 * MIN) },
      { projectId: 'ecommerce', text: 'Usman deployed v3.1.9', createdAt: ago(26 * HOUR) },
      { projectId: 'ecommerce', text: 'Docker registry credentials rotated', createdAt: ago(5 * DAY) },
      { projectId: 'portfolio', text: 'Sara deployed v2.1.1', createdAt: ago(2 * HOUR) },
      { projectId: 'portfolio', text: 'Workflow pages.yml updated', createdAt: ago(9 * DAY) },
      { projectId: 'task-manager', text: 'Usman’s deployment v0.9.7 failed', createdAt: ago(41 * MIN) },
      { projectId: 'task-manager', text: 'Health check started failing', createdAt: ago(44 * MIN) },
      { projectId: 'task-manager', text: 'Branch develop protected', createdAt: ago(3 * DAY) },
    ],
  })

  // Explicit ids were used for deployments: move the sequence past them.
  await prisma.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('"Deployment"', 'id'), (SELECT MAX(id) FROM "Deployment"))`)

  console.log('Seed complete. Demo logins:')
  for (const u of USERS) if (u.password) console.log(`  ${u.role.padEnd(9)} ${u.email}  /  ${u.password}`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
