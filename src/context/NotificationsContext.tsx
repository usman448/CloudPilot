import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useAuth } from '@/context/AuthContext'
import * as alertsService from '@/services/alertsService'
import type { Alert } from '@/types'

interface NotificationsContextValue {
  alerts: Alert[]
  loading: boolean
  unreadCount: number
  markAsRead: (id: string) => void
  markAllRead: () => void
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null)

/**
 * Single source of truth for alerts. The topbar bell AND the Alerts page both read
 * from here, so "mark as read" in one place updates the other instantly.
 */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)

  const { user } = useAuth()
  const userId = user?.id

  // Load once the user is signed in, then refresh every 15 s so new alerts (e.g. a failed pipeline) appear.
  useEffect(() => {
    if (!userId) {
      setAlerts([])
      return
    }
    let cancelled = false
    const load = () =>
      alertsService
        .getAlerts()
        .then((data) => { if (!cancelled) setAlerts(data) })
        .catch(() => { /* keep the last known alerts */ })
        .finally(() => { if (!cancelled) setLoading(false) })
    void load()
    const timer = setInterval(() => void load(), 15000)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [userId])

  // Optimistic update: change the UI first, tell the server afterwards (and re-sync if it fails).
  const resync = useCallback(() => {
    alertsService.getAlerts().then(setAlerts).catch(() => undefined)
  }, [])

  const markAsRead = useCallback((id: string) => {
    setAlerts((list) => list.map((a) => (a.id === id ? { ...a, read: true } : a)))
    alertsService.markAlertRead(id).catch(resync)
  }, [resync])

  const markAllRead = useCallback(() => {
    setAlerts((list) => list.map((a) => ({ ...a, read: true })))
    alertsService.markAllAlertsRead().catch(resync)
  }, [resync])

  const unreadCount = useMemo(() => alerts.filter((a) => !a.read).length, [alerts])
  const value = useMemo(
    () => ({ alerts, loading, unreadCount, markAsRead, markAllRead }),
    [alerts, loading, unreadCount, markAsRead, markAllRead],
  )
  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}

export function useNotifications(): NotificationsContextValue {
  const ctx = useContext(NotificationsContext)
  if (!ctx) throw new Error('useNotifications must be used inside <NotificationsProvider>')
  return ctx
}
