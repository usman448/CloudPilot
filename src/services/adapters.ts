import type { Alert, Deployment, LogEntry, PipelineStep, TeamMember } from '@/types'
import { formatDuration, timeAgo } from '@/utils/format'

/** Converts API JSON (ISO timestamps) into the shapes the existing UI components expect. */

export interface DeploymentDto {
  id: string
  projectId: string
  projectName: string
  environment: Deployment['environment']
  kind: 'Deploy' | 'Rollback'
  commit: string
  imageTag: string
  status: Deployment['status']
  initiatedBy: string
  createdAt: string
  previousImageTag: string
  rollbackToId: string | null
}

export const toDeployment = (d: DeploymentDto): Deployment => ({
  id: d.id,
  projectId: d.projectId,
  projectName: d.projectName,
  environment: d.environment,
  commit: d.commit,
  imageTag: d.imageTag,
  status: d.status,
  initiatedBy: d.initiatedBy,
  when: timeAgo(d.createdAt),
  previousImageTag: d.previousImageTag,
  kind: d.kind,
  rollbackToId: d.rollbackToId,
})

export interface StepDto { name: string; state: PipelineStep['state']; durationMs: number | null }

export const toStep = (s: StepDto): PipelineStep => ({
  name: s.name,
  state: s.state,
  duration:
    s.state === 'running' ? 'running'
      : s.state === 'pending' ? '—'
        : formatDuration(Math.max(1, Math.round((s.durationMs ?? 0) / 1000))),
})

export const clockTime = (iso: string): string =>
  new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

export interface LogDto {
  id: string
  timestamp: string
  level: LogEntry['level']
  message: string
  accent: boolean
  projectName: string | null
}

export const toLogEntry = (l: LogDto, withProject = false): LogEntry => ({
  id: l.id,
  time: clockTime(l.timestamp),
  level: l.level,
  message: withProject && l.projectName ? `[${l.projectName}] ${l.message}` : l.message,
  accent: l.accent,
})

export interface AlertDto {
  id: string
  title: string
  source: string
  severity: Alert['severity']
  createdAt: string
  read: boolean
}

export const toAlert = (a: AlertDto): Alert => ({
  id: a.id, title: a.title, source: a.source, severity: a.severity, when: timeAgo(a.createdAt), read: a.read,
})

export type MemberDto = TeamMember
