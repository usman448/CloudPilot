import { Router } from 'express'
import { prisma } from '../db.js'
import { projectInclude, toAlertDto, toDeploymentDto, toProjectDto } from '../services/mappers.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()
const DAY = 86400_000

function pct(cur: number, prev: number): string {
  if (prev === 0) return cur > 0 ? 'New' : '0%'
  const v = Math.round(((cur - prev) / prev) * 100)
  return `${v > 0 ? '+' : ''}${v}%`
}

const dayStart = (offsetDays: number) => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return new Date(d.getTime() - offsetDays * DAY)
}

/** Everything the Overview page needs, computed from real rows. */
router.get('/', asyncHandler(async (_req, res) => {
  const now = Date.now()
  const since14 = dayStart(13)
  const [projects, envs, finished, latestLive, recentDeployments, recentAlerts, settings] = await Promise.all([
    prisma.project.findMany({ include: projectInclude, orderBy: { createdAt: 'asc' } }),
    prisma.projectEnvironment.count({ where: { currentImageTag: { not: null } } }),
    prisma.deployment.findMany({
      where: { status: { in: ['SUCCESSFUL', 'FAILED'] }, createdAt: { gte: since14 } },
      select: { status: true, createdAt: true },
    }),
    prisma.deployment.findFirst({ where: { status: 'SUCCESSFUL', environment: 'PRODUCTION' }, orderBy: { id: 'desc' }, select: { imageTag: true } }),
    prisma.deployment.findMany({ include: { project: { select: { name: true } } }, orderBy: { id: 'desc' }, take: 3 }),
    prisma.alert.findMany({ orderBy: { createdAt: 'desc' }, take: 2 }),
    prisma.workspaceSettings.findUnique({ where: { id: 1 } }),
  ])
  const [totalSuccessful, totalFailed] = await Promise.all([
    prisma.deployment.count({ where: { status: 'SUCCESSFUL' } }),
    prisma.deployment.count({ where: { status: 'FAILED' } }),
  ])

  // Per-day buckets for the last 14 days (oldest first).
  const days = [...Array(14).keys()].map((i) => {
    const start = dayStart(13 - i)
    const inDay = finished.filter((d) => d.createdAt >= start && d.createdAt < new Date(start.getTime() + DAY))
    const ok = inDay.filter((d) => d.status === 'SUCCESSFUL').length
    return { start, ok, bad: inDay.length - ok }
  })
  let lastRate = 100
  const points = days.map((d) => {
    if (d.ok + d.bad > 0) lastRate = Math.round((d.ok / (d.ok + d.bad)) * 1000) / 10
    return { at: d.start.toISOString(), value: lastRate }
  })
  const okTotal14 = days.reduce((n, d) => n + d.ok, 0)
  const badTotal14 = days.reduce((n, d) => n + d.bad, 0)
  const rate14 = okTotal14 + badTotal14 ? Math.round((okTotal14 / (okTotal14 + badTotal14)) * 1000) / 10 : 100

  const week = (from: number, to: number, status: 'SUCCESSFUL' | 'FAILED') =>
    finished.filter((d) => d.status === status && d.createdAt.getTime() >= now - to * DAY && d.createdAt.getTime() < now - from * DAY).length
  const okThis = week(0, 7, 'SUCCESSFUL'), okPrev = week(7, 14, 'SUCCESSFUL')
  const badThis = week(0, 7, 'FAILED'), badPrev = week(7, 14, 'FAILED')

  const last7 = days.slice(-7)
  const newProjects = projects.filter((p) => p.createdAt.getTime() > now - 30 * DAY).length
  const cumulativeProjects = last7.slice(-6).map((d) => projects.filter((p) => p.createdAt.getTime() < d.start.getTime() + DAY).length)
  const healthyApps = projects.filter((p) => toProjectDto(p).health === 'Healthy').length

  res.json({
    summary: `${projects.length} project${projects.length === 1 ? '' : 's'} and ${envs} live app${envs === 1 ? '' : 's'}. ${rate14}% of deployments succeeded in the last 14 days.`,
    liveVersion: latestLive ? (latestLive.imageTag.split(':')[1] ?? latestLive.imageTag) : '—',
    stats: [
      { id: 'projects', label: 'Total Projects', value: String(projects.length), badge: newProjects > 0 ? `+${newProjects}` : 'Total', badgeTone: 'success', accent: 'accent', series: cumulativeProjects },
      { id: 'successful', label: 'Successful Deployments', value: String(totalSuccessful), badge: pct(okThis, okPrev), badgeTone: okThis >= okPrev ? 'success' : 'warning', accent: 'success', series: last7.map((d) => d.ok) },
      { id: 'failed', label: 'Failed Deployments', value: String(totalFailed), badge: pct(badThis, badPrev), badgeTone: badThis <= badPrev ? 'success' : 'danger', accent: 'danger', series: last7.map((d) => d.bad) },
      { id: 'apps', label: 'Active Applications', value: String(envs), badge: `${healthyApps}/${projects.length} healthy`, badgeTone: healthyApps === projects.length ? 'success' : 'warning', accent: 'info', series: Array(6).fill(envs) },
    ],
    successRate: { label: `${rate14}% · last 14 days`, points },
    appHealth: projects.map((p) => {
      const dto = toProjectDto(p)
      return { id: dto.id, name: dto.name, health: dto.health, uptimePercent: dto.uptimePercent }
    }),
    recentDeployments: recentDeployments.map(toDeploymentDto),
    recentAlerts: recentAlerts.map((a) => {
      const dto = toAlertDto(a)
      return { id: dto.id, text: `${dto.title} · ${dto.source.split(' · ')[0]}`, severity: dto.severity }
    }),
    integration: {
      title: 'GitHub integration (simulated)',
      detail: `${projects.length} repositor${projects.length === 1 ? 'y' : 'ies'} tracked for ${settings?.githubOrg ?? 'your org'}`,
      status: 'Simulated',
    },
  })
}))

export default router
