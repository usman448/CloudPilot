import { Bell } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import Dropdown from '@/components/ui/Dropdown'
import { useNotifications } from '@/context/NotificationsContext'
import { cn } from '@/utils/cn'
import { notify } from '@/utils/notify'

export default function NotificationPanel() {
  const { alerts, unreadCount, markAsRead, markAllRead, loading } = useNotifications()
  const navigate = useNavigate()

  return (
    <Dropdown
      panelClassName="w-[340px] max-w-[90vw]"
      panelRole="dialog"
      panelLabel="Notifications"
      trigger={({ open, toggle }) => (
        <button
          type="button"
          onClick={toggle}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`Notifications, ${unreadCount} unread`}
          className="icon-btn"
        >
          <Bell size={18} aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="badge absolute -right-1 -top-1 bg-blush !px-1.5 !py-0 text-[10px] !text-[#1E3F3C]">{unreadCount}</span>
          )}
        </button>
      )}
    >
      {({ close }) => (
        <div>
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <span className="font-semibold">Notifications</span>
            <button
              type="button"
              disabled={unreadCount === 0}
              onClick={() => { markAllRead(); notify.success('All notifications marked as read') }}
              className="text-[12px] text-link hover:underline disabled:opacity-40"
            >
              Mark all read
            </button>
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {loading && <li className="px-4 py-6 text-center text-muted">Loading…</li>}
            {!loading && alerts.length === 0 && <li className="px-4 py-6 text-center text-muted">You're all caught up.</li>}
            {alerts.slice(0, 5).map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => { markAsRead(a.id); close(); navigate('/alerts') }}
                  className="flex w-full items-start gap-3 border-b border-line px-4 py-3 text-left menu-item"
                >
                  <span
                    className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full',
                      a.read ? 'bg-muted/40' : a.severity === 'Critical' ? 'bg-danger' : 'bg-warning')}
                  />
                  <span className="min-w-0">
                    <span className={cn('block truncate', !a.read && 'font-semibold')}>{a.title}</span>
                    <span className="block truncate text-[12px] text-muted">{a.source} · {a.when}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <Link to="/alerts" onClick={close} className="block px-4 py-3 text-center text-[12px] text-link hover:underline">
            View all alerts
          </Link>
        </div>
      )}
    </Dropdown>
  )
}
