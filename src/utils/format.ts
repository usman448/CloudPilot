import type { Project } from '@/types'

/** 'a3f9c21d8e...' -> 'a3f9c21' (GitHub-style short commit hash) */
export const shortHash = (hash: string): string => hash.slice(0, 7)

/** 72 -> '1m 12s', 4 -> '4s' */
export function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return m > 0 ? `${m}m ${s}s` : `${s}s`
}

export const formatPercent = (value: number, digits = 0): string => `${value.toFixed(digits)}%`

/** 'E-Commerce Platform' -> 'e-commerce-platform' (used to build ids / URLs) */
export const slugify = (text: string): string =>
  text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

/** 'Healthy · 182 ms'  or  'Unhealthy · no response' */
export const healthSummary = (p: Project): string =>
  p.health === 'Healthy' ? `Healthy · ${p.responseMs} ms` : 'Unhealthy · HTTP 503'

/** 5 -> '5s ago', 125 -> '2m ago', 7300 -> '2h ago' */
export function formatElapsed(totalSeconds: number): string {
  if (totalSeconds < 60) return `${totalSeconds}s ago`
  if (totalSeconds < 3600) return `${Math.floor(totalSeconds / 60)}m ago`
  return `${Math.floor(totalSeconds / 3600)}h ago`
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** ISO timestamp -> '2 min ago', '3 h ago', 'Yesterday', 'Mon', 'Last week' (same style as the original mockups) */
export function timeAgo(iso: string | null | undefined): string {
  if (!iso) return '—'
  const then = new Date(iso)
  const seconds = Math.floor((Date.now() - then.getTime()) / 1000)
  if (seconds < 45) return 'Just now'
  if (seconds < 3600) return `${Math.max(1, Math.round(seconds / 60))} min ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const days = Math.round((startOfDay(new Date()) - startOfDay(then)) / 86400000)
  if (days <= 1) return 'Yesterday'
  if (days < 7) return WEEKDAYS[then.getDay()]
  if (days < 14) return 'Last week'
  return then.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}
