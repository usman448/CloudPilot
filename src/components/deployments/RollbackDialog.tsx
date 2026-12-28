import ConfirmationDialog from '@/components/ui/ConfirmationDialog'
import type { Deployment } from '@/types'

interface RollbackDialogProps {
  /** The deployment being rolled back, or null when the dialog is closed */
  target: Deployment | null
  busy: boolean
  onConfirm: () => void
  onCancel: () => void
}

/** The "Roll back Cloud API?" popup from the mockup. Shared by the list page and the details page. */
export default function RollbackDialog({ target, busy, onConfirm, onCancel }: RollbackDialogProps) {
  if (!target) return null
  return (
    <ConfirmationDialog
      open
      title={`Roll back ${target.projectName}?`}
      description={
        <>
          {target.environment} will return to <code className="font-mono text-xs">{target.previousImageTag}</code>. The
          current release stays in history.
        </>
      }
      confirmLabel="Confirm rollback"
      busy={busy}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  )
}
