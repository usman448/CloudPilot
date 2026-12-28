import { useCallback, useState } from 'react'
import { rollbackDeployment } from '@/services/deploymentsService'
import type { Deployment } from '@/types'
import { notify } from '@/utils/notify'
import { rollbackBlockedReason } from '@/utils/rollback'

/**
 * All rollback behaviour in one hook, shared by the Deployments list and the details page:
 *   requestRollback(d) -> opens the confirmation dialog (or explains why it can't)
 *   confirm()          -> calls the (simulated) service, shows a toast, then onDone()
 */
export function useRollback(onDone?: () => void) {
  const [target, setTarget] = useState<Deployment | null>(null)
  const [busy, setBusy] = useState(false)

  const requestRollback = useCallback((deployment: Deployment) => {
    const reason = rollbackBlockedReason(deployment)
    if (reason) notify.warning(`Can't roll back ${deployment.id}`, reason)
    else setTarget(deployment)
  }, [])

  const cancel = useCallback(() => setTarget(null), [])

  const confirm = useCallback(async () => {
    if (!target) return
    setBusy(true)
    try {
      const created = await rollbackDeployment(target.id)
      notify.warning('Rollback started', `Restoring ${created.imageTag}`)
      setTarget(null)
      onDone?.()
    } catch (err) {
      notify.error('Rollback failed', err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }, [target, onDone])

  return { target, busy, requestRollback, cancel, confirm }
}
