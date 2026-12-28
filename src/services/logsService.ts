import { api } from '@/services/api'
import { toLogEntry, type LogDto } from '@/services/adapters'
import type { LogsData } from '@/types'

export interface LogQuery {
  projectId?: string
  environment?: string
  level?: 'INFO' | 'WARN' | 'ERROR'
  q?: string
}

/** Server-side filters are supported (project, environment, level, search); the page also filters what is loaded. */
export async function getLogs(query: LogQuery = {}): Promise<LogsData> {
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(query)) if (v) params.set(k, v)
  const qs = params.toString()
  const rows = await api<LogDto[]>(`/logs${qs ? `?${qs}` : ''}`)
  const source = query.projectId ? `${rows[0]?.projectName ?? query.projectId}` : 'All projects · all environments'
  return { source, entries: rows.map((l) => toLogEntry(l, !query.projectId)) }
}
