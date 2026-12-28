import type { ReactNode } from 'react'
import Modal from '@/components/ui/Modal'

interface ConfirmationDialogProps {
  open: boolean
  title: string
  description: ReactNode
  confirmLabel: string
  cancelLabel?: string
  /** True while the confirmed action is running: buttons are disabled so it can't be sent twice */
  busy?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/** A small "Are you sure?" dialog for risky actions. Built on <Modal>, used for rollbacks. */
export default function ConfirmationDialog({
  open, title, description, confirmLabel, cancelLabel = 'Cancel', busy = false, onConfirm, onCancel,
}: ConfirmationDialogProps) {
  return (
    <Modal
      open={open}
      title={title}
      description={description}
      showClose={false}
      widthClassName="max-w-[460px]"
      onClose={busy ? () => undefined : onCancel} // Escape / backdrop do nothing mid-action
    >
      <div className="mt-4 flex justify-end gap-2.5">
        <button type="button" className="btn-ghost" onClick={onCancel} disabled={busy}>{cancelLabel}</button>
        <button type="button" className="btn-danger" onClick={onConfirm} disabled={busy}>
          {busy ? 'Working…' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
