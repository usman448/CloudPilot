import type { LogEntry, LogLevel, LogLevelFilter } from '@/types'

const levelForFilter: Record<Exclude<LogLevelFilter, 'All levels'>, LogLevel> = { Errors: 'ERROR', Warnings: 'WARN' }

/** Pure function: keeps lines matching the level button AND the typed text (time, level or message). */
export function filterLogs(entries: LogEntry[], query: string, level: LogLevelFilter): LogEntry[] {
  const needle = query.trim().toLowerCase()
  return entries.filter((e) => {
    const matchesLevel = level === 'All levels' || e.level === levelForFilter[level]
    const matchesText = needle === '' || `${e.time} ${e.level} ${e.message}`.toLowerCase().includes(needle)
    return matchesLevel && matchesText
  })
}

/** One line as plain text, e.g. "14:03:29 ERROR Deployment marked as failed" (used by Copy logs). */
export const formatLogLine = (e: LogEntry): string => `${e.time} ${e.level} ${e.message}`
