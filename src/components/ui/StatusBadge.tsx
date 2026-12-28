import type { BadgeTone, DeploymentStatus } from '@/types'
import { cn } from '@/utils/cn'
import { deploymentTone, toneClasses } from '@/utils/status'

interface StatusBadgeProps {
  label: string
  tone: BadgeTone
  className?: string
}

/** A small coloured pill. The colour comes from `tone`, never from the component using it. */
export default function StatusBadge({ label, tone, className }: StatusBadgeProps) {
  return <span className={cn('badge', toneClasses[tone], className)}>{label}</span>
}

/** Convenience wrapper: <DeploymentStatusBadge status="Failed" /> -> red "Failed" pill */
export function DeploymentStatusBadge({ status }: { status: DeploymentStatus }) {
  return <StatusBadge label={status} tone={deploymentTone[status]} />
}
