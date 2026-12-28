import StatusBadge from '@/components/ui/StatusBadge'
import StatusDot from '@/components/ui/StatusDot'
import type { Alert } from '@/types'
import { cn } from '@/utils/cn'
import { severityTone } from '@/utils/status'

interface AlertCardProps {
  alert: Alert
  onMarkRead: (id: string) => void
}

/** One alert row. Unread = glowing border, "· new" label, and clickable to mark it as read. */
export default function AlertCard({ alert, onMarkRead }: AlertCardProps) {
  const unread = !alert.read
  const classes = cn(unread ? 'card-glow' : 'card', 'lift flex flex-wrap items-center gap-x-3 gap-y-1 !py-3.5')

  const content = (
    <>
      <StatusDot tone={alert.severity === 'Critical' ? 'danger' : 'warning'} />
      <div className="min-w-0 flex-1">
        <div className="font-semibold">{alert.title}{unread && ' · new'}</div>
        <div className="truncate text-muted">{alert.source}</div>
      </div>
      <div className="flex items-center gap-2.5">
        <StatusBadge label={alert.severity} tone={severityTone[alert.severity]} />
        <span className="whitespace-nowrap text-muted">{alert.when}</span>
      </div>
    </>
  )

  if (!unread) return <article className={classes}>{content}</article>

  return (
    <button type="button" className={cn(classes, 'w-full text-left')} onClick={() => onMarkRead(alert.id)} title="Click to mark as read">
      {content}
      <span className="sr-only">Mark as read</span>
    </button>
  )
}
