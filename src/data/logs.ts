import type { LogEntry } from '@/types'

export const logsSource = 'Task Management App · Development'

/** Newest first, same lines as the Logs mockup. `accent` = the cyan highlighted line. */
export const logEntries: LogEntry[] = [
  { id: 'lg-8', time: '14:03:29', level: 'ERROR', message: 'Deployment marked as failed' },
  { id: 'lg-7', time: '14:03:28', level: 'ERROR', message: 'Health check failed after 30s' },
  { id: 'lg-6', time: '14:03:17', level: 'WARN', message: 'Retry 2/3 · no healthy response' },
  { id: 'lg-5', time: '14:03:02', level: 'INFO', message: 'GET /api/health → 503', accent: true },
  { id: 'lg-4', time: '14:02:58', level: 'INFO', message: 'Container started on port 3000' },
  { id: 'lg-3', time: '14:02:11', level: 'INFO', message: 'Pushing image task-app:v0.9.7' },
  { id: 'lg-2', time: '14:01:40', level: 'INFO', message: 'Docker build completed in 64s' },
  { id: 'lg-1', time: '14:00:36', level: 'INFO', message: 'Tests passed · 142 of 142' },
]
