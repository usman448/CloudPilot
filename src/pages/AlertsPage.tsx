import AlertCard from '@/components/alerts/AlertCard'
import EmptyState from '@/components/ui/EmptyState'
import PageHeader from '@/components/ui/PageHeader'
import Skeleton from '@/components/ui/Skeleton'
import { useNotifications } from '@/context/NotificationsContext'
import { notify } from '@/utils/notify'

export default function AlertsPage() {
  // The same shared state the topbar bell uses, so both always agree.
  const { alerts, loading, unreadCount, markAsRead, markAllRead } = useNotifications()

  return (
    <>
      <PageHeader
        title="Alerts"
        subtitle={unreadCount === 0 ? 'All caught up' : `${unreadCount} unread`}
        actions={
          <button
            type="button"
            className="btn-ghost"
            disabled={unreadCount === 0}
            onClick={() => { markAllRead(); notify.success('All alerts marked as read') }}
          >
            Mark all read
          </button>
        }
      />

      {loading && (
        <div className="flex flex-col gap-3" aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[76px] rounded-card" />)}
        </div>
      )}

      {!loading && alerts.length === 0 && (
        <div className="card"><EmptyState title="No alerts" message="Failed deployments and unhealthy apps will show up here." /></div>
      )}

      <div className="flex flex-col gap-3">
        {!loading && alerts.map((a) => (
          <AlertCard key={a.id} alert={a} onMarkRead={(id) => { markAsRead(id); notify.success('Alert marked as read') }} />
        ))}
      </div>
    </>
  )
}
