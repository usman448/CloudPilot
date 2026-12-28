import type { Deployment } from '@/types'

/**
 * Business rule in ONE place: can this deployment be rolled back?
 * Returns a human-readable reason when it can't, or null when it can.
 * The UI checks it before opening the dialog, the service checks it again (a real API would too).
 */
export function rollbackBlockedReason(d: Deployment): string | null {
  if (d.status === 'Queued') return 'This deployment has not released anything yet, so there is nothing to roll back.'
  if (d.status === 'Running') return 'Wait for this deployment to finish before rolling it back.'
  return null
}
