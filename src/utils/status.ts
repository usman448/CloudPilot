import type { AlertSeverity, BadgeTone, DeploymentStatus, HealthStatus, LogLevel, MemberStatus, Role } from '@/types'

export type { BadgeTone }

/** Tailwind classes for each tone (text colour + soft background). */
export const toneClasses: Record<BadgeTone, string> = {
  success: 'bg-success-soft text-success',
  danger: 'bg-danger-soft text-danger',
  warning: 'bg-warning-soft text-warning',
  info: 'bg-info-soft text-info',
  queued: 'bg-queued-soft text-queued',
  violet: 'bg-violet-soft text-violet',
}

/** Text colour per tone (used by status dots, which use `currentColor`). */
export const toneText: Record<BadgeTone, string> = {
  success: 'text-success',
  danger: 'text-danger',
  warning: 'text-warning',
  info: 'text-info',
  queued: 'text-queued',
  violet: 'text-violet',
}

export const deploymentTone: Record<DeploymentStatus, BadgeTone> = {
  Successful: 'success',
  Failed: 'danger',
  Running: 'info',
  Queued: 'queued',
}

export const healthTone: Record<HealthStatus, BadgeTone> = { Healthy: 'success', Unhealthy: 'danger' }
export const severityTone: Record<AlertSeverity, BadgeTone> = { Critical: 'danger', Warning: 'queued' }
export const memberStatusTone: Record<MemberStatus, BadgeTone> = { Active: 'success', Invited: 'queued' }
export const roleTone: Record<Role, BadgeTone> = { Admin: 'violet', Developer: 'violet', Viewer: 'violet' }
export const logLevelTone: Record<LogLevel, BadgeTone> = { INFO: 'info', WARN: 'warning', ERROR: 'danger' }
