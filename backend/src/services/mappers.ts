import type { Alert, Deployment, DeploymentStep, LogEntry, Project, ProjectEnvironment, User } from '@prisma/client'
import { label } from '../utils/misc.js'

/** Row -> JSON shapes the frontend expects (timestamps are ISO strings; the UI formats them). */

export const formatDeploymentId = (id: number) => `dep-${id}`
export const parseDeploymentId = (raw: string): number | null => {
  const n = Number(raw.replace(/^dep-/, ''))
  return Number.isInteger(n) && n > 0 ? n : null
}
export const parseAlertId = (raw: string): number | null => {
  const n = Number(raw.replace(/^al-/, ''))
  return Number.isInteger(n) && n > 0 ? n : null
}

export function toDeploymentDto(d: Deployment & { project: { name: string } }) {
  return {
    id: formatDeploymentId(d.id),
    projectId: d.projectId,
    projectName: d.project.name,
    environment: label(d.environment),
    kind: label(d.kind),
    commit: d.commit,
    imageTag: d.imageTag,
    status: label(d.status),
    initiatedBy: d.initiatedByName,
    createdAt: d.createdAt.toISOString(),
    startedAt: d.startedAt?.toISOString() ?? null,
    finishedAt: d.finishedAt?.toISOString() ?? null,
    previousImageTag: d.previousImageTag,
    rollbackToId: d.rollbackToId ? formatDeploymentId(d.rollbackToId) : null,
    simulated: true,
  }
}

export function toStepDto(s: DeploymentStep) {
  return { name: s.name, state: s.state.toLowerCase(), durationMs: s.durationMs }
}

export function toLogDto(l: LogEntry & { project?: { name: string } | null }) {
  return {
    id: `lg-${l.id}`,
    timestamp: l.createdAt.toISOString(),
    level: l.level,
    message: l.message,
    accent: l.accent,
    projectId: l.projectId,
    projectName: l.project?.name ?? null,
    environment: l.environment ? label(l.environment) : null,
    deploymentId: l.deploymentId ? formatDeploymentId(l.deploymentId) : null,
  }
}

export function toAlertDto(a: Alert) {
  return {
    id: `al-${a.id}`,
    title: a.title,
    source: a.source,
    severity: label(a.severity),
    createdAt: a.createdAt.toISOString(),
    read: a.read,
  }
}

export function toMemberDto(u: User) {
  return { id: u.id, name: u.name, email: u.email, role: label(u.role), status: label(u.status) }
}

export function toEnvironmentDto(e: ProjectEnvironment) {
  return {
    name: label(e.name),
    host: e.host,
    health: label(e.health),
    responseMs: e.responseMs,
    uptimePercent: e.uptimePercent,
    currentImageTag: e.currentImageTag,
  }
}

type ProjectWithRelations = Project & {
  environments: ProjectEnvironment[]
  deployments: Array<{ status: Deployment['status']; createdAt: Date }>
}

export function toProjectDto(p: ProjectWithRelations) {
  const primary = p.environments.find((e) => e.name === p.environment)
  const hostOf = (name: 'PRODUCTION' | 'DEVELOPMENT') =>
    p.environments.find((e) => e.name === name)?.host ?? 'Not provisioned'
  const last = p.deployments[0]
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    repoUrl: p.repoUrl,
    branch: p.branch,
    environment: label(p.environment),
    health: label(primary?.health ?? 'HEALTHY'),
    lastDeploymentStatus: last ? label(last.status) : 'Queued',
    lastDeploymentAt: last?.createdAt.toISOString() ?? null,
    workflow: p.workflow,
    autoDeploy: p.autoDeploy,
    productionHost: hostOf('PRODUCTION'),
    developmentHost: hostOf('DEVELOPMENT'),
    healthEndpoint: p.healthEndpoint,
    containerPort: p.containerPort,
    hostPort: p.hostPort,
    // Only the NAMES of env vars are exposed; values stay on the server.
    envKeys: p.envVars && typeof p.envVars === 'object' && !Array.isArray(p.envVars) ? Object.keys(p.envVars) : [],
    responseMs: primary?.responseMs ?? 0,
    uptimePercent: primary?.uptimePercent ?? 100,
    environments: p.environments.map(toEnvironmentDto),
  }
}

export const projectInclude = {
  environments: true,
  deployments: { orderBy: { createdAt: 'desc' as const }, take: 1, select: { status: true, createdAt: true } },
}
