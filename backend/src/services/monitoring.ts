import type { Environment } from '@prisma/client'
import { prisma } from '../db.js'
import { env } from '../config/env.js'
import { clamp, label } from '../utils/misc.js'
import { collectDockerMetrics } from './dockerExecutor.js'

/*
 * SIMULATED monitoring. A timer inserts one MetricSample per deployed environment (random walk
 * around the previous values). All reads come from PostgreSQL. To use CloudWatch / Prometheus later,
 * replace `nextSample` with a real collector; the API and tables stay the same.
 */

const drift = (value: number, spread: number) => Math.round(value + (Math.random() - 0.5) * 2 * spread)

export interface SampleValues {
  cpu: number
  memory: number
  disk: number
  responseMs: number
}

export function nextSample(prev: SampleValues | null, healthy: boolean): SampleValues & { healthy: boolean } {
  const p = prev ?? { cpu: 40, memory: 60, disk: 50, responseMs: 180 }
  return {
    cpu: clamp(drift(p.cpu, 9), 5, 95),
    memory: clamp(drift(p.memory, 4), 20, 95),
    disk: clamp(drift(p.disk, 1), 20, 95),
    responseMs: healthy ? clamp(drift(p.responseMs || 180, 25), 60, 450) : 0,
    healthy,
  }
}

/** Inserts one sample for an environment. Skipped if a fresher one than `minAgeMs` exists. */
export async function sampleOnce(projectId: string, environment: Environment, minAgeMs = 0): Promise<void> {
  const row = await prisma.projectEnvironment.findUnique({ where: { projectId_name: { projectId, name: environment } } })
  if (!row || !row.currentImageTag) return // nothing deployed -> nothing to monitor
  const prev = await prisma.metricSample.findFirst({ where: { projectId, environment }, orderBy: { createdAt: 'desc' } })
  if (prev && Date.now() - prev.createdAt.getTime() < minAgeMs) return

  let s: SampleValues & { healthy: boolean }
  if (env.EXECUTOR === 'docker') {
    // REAL metrics from the running container
    const proj = await prisma.project.findUnique({ where: { id: projectId } })
    const m = proj ? await collectDockerMetrics(projectId, environment, proj.hostPort, proj.healthEndpoint) : null
    s = m ?? { cpu: 0, memory: 0, disk: prev?.disk ?? 0, responseMs: 0, healthy: false }
    const nowHealth = s.healthy ? 'HEALTHY' : 'UNHEALTHY'
    if (nowHealth !== row.health) {
      await prisma.projectEnvironment.update({ where: { id: row.id }, data: { health: nowHealth } })
      if (!s.healthy && proj) {
        await prisma.alert.create({ data: { projectId, title: 'Application unhealthy', source: `${proj.name} · ${proj.healthEndpoint}`, severity: 'CRITICAL' } })
      }
    }
  } else {
    const healthy = row.health === 'HEALTHY' && Math.random() > 0.015 // simulated: rare one-off blips
    s = nextSample(prev, healthy)
  }
  await prisma.metricSample.create({ data: { projectId, environment, ...s } })

  // Rolling 24h uptime from stored checks.
  const since = new Date(Date.now() - 24 * 3600 * 1000)
  const [total, ok] = await Promise.all([
    prisma.metricSample.count({ where: { projectId, environment, createdAt: { gte: since } } }),
    prisma.metricSample.count({ where: { projectId, environment, createdAt: { gte: since }, healthy: true } }),
  ])
  const uptimePercent = total ? Math.round((ok / total) * 10000) / 100 : 100
  await prisma.projectEnvironment.update({ where: { id: row.id }, data: { responseMs: s.responseMs, uptimePercent } })

  if (s.cpu > 80) {
    const source = `${(await prisma.project.findUnique({ where: { id: projectId } }))?.name ?? projectId} · ${label(environment)}`
    const recent = await prisma.alert.findFirst({
      where: { title: 'High CPU usage', source, createdAt: { gte: new Date(Date.now() - 30 * 60 * 1000) } },
    })
    if (!recent) await prisma.alert.create({ data: { projectId, title: 'High CPU usage', source, severity: 'WARNING' } })
  }
}

async function tick() {
  const rows = await prisma.projectEnvironment.findMany({ where: { currentImageTag: { not: null } }, select: { projectId: true, name: true } })
  for (const r of rows) await sampleOnce(r.projectId, r.name).catch((e) => console.error('[monitoring]', e))
}

export function startMetricsSimulator(): void {
  if (!env.METRICS_SIMULATOR) return
  const timer = setInterval(() => void tick().catch((e) => console.error('[monitoring]', e)), env.METRICS_INTERVAL_MS)
  timer.unref()
}

export async function getSnapshot(projectId: string, environment: Environment) {
  const project = await prisma.project.findUnique({ where: { id: projectId } })
  const envRow = project && (await prisma.projectEnvironment.findUnique({ where: { projectId_name: { projectId, name: environment } } }))
  if (!project || !envRow) return null

  const recent = await prisma.metricSample.findMany({ where: { projectId, environment }, orderBy: { createdAt: 'desc' }, take: 60 })
  const latest = recent[0]
  // Charts: 11 points, 5 samples (~5 min) apart, oldest first.
  const picks = [...Array(11).keys()].map((i) => recent[i * 5]).filter((s): s is NonNullable<typeof s> => Boolean(s)).reverse()
  const now = Date.now()

  return {
    target: `${project.name} · ${label(environment)}`,
    projectId,
    environment: label(environment),
    status: label(envRow.health),
    simulated: true,
    metrics: {
      cpu: latest?.cpu ?? 0,
      memory: latest?.memory ?? 0,
      disk: latest?.disk ?? 0,
      responseMs: latest?.responseMs ?? 0,
      uptimePercent: envRow.uptimePercent,
    },
    cpu: picks.map((s) => ({ at: s.createdAt.toISOString(), value: s.cpu })),
    memory: picks.map((s) => ({ at: s.createdAt.toISOString(), value: s.memory })),
    healthChecks: [...recent].reverse().map((s) => ({ minutesAgo: Math.max(0, Math.round((now - s.createdAt.getTime()) / 60000)), healthy: s.healthy })),
    refreshedAt: (latest?.createdAt ?? new Date()).toISOString(),
  }
}
