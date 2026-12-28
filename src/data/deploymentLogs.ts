import type { Deployment, LogEntry } from '@/types'

const shortEnv = (d: Deployment): string => (d.environment === 'Production' ? 'prod' : 'dev')

/**
 * SIMULATED deployment logs, generated from the deployment's status.
 * For dep-2839 (Failed) this produces exactly the lines in your mockup.
 * A real backend would stream these from GitHub Actions / Docker / EC2.
 */
export function buildDeploymentLogs(d: Deployment): LogEntry[] {
  const line = (i: number, time: string, level: LogEntry['level'], message: string, accent = false): LogEntry => ({
    id: `${d.id}-${i}`, time, level, message, accent,
  })

  switch (d.status) {
    case 'Queued':
      return [line(0, '14:02:05', 'INFO', `Waiting for a free runner · ${d.imageTag}`)]
    case 'Running':
      return [
        line(0, '14:02:11', 'INFO', `Deploying ${d.imageTag} to AWS EC2 (${shortEnv(d)})`, true),
        line(1, '14:02:58', 'INFO', 'Container starting on port 3000'),
      ]
    case 'Successful':
      return [
        line(0, '14:02:11', 'INFO', `Deploying ${d.imageTag} to AWS EC2 (${shortEnv(d)})`, true),
        line(1, '14:02:58', 'INFO', 'Container started on port 3000'),
        line(2, '14:03:02', 'INFO', 'GET /api/health → 200'),
        line(3, '14:03:09', 'INFO', `Health check passed · ${d.imageTag} is live`),
      ]
    case 'Failed':
      return [
        line(0, '14:02:11', 'INFO', `Deploying ${d.imageTag} to AWS EC2 (${shortEnv(d)})`, true),
        line(1, '14:02:58', 'INFO', 'Container started on port 3000'),
        line(2, '14:03:02', 'INFO', 'GET /api/health → 503'),
        line(3, '14:03:17', 'WARN', 'Retry 2/3 · no healthy response'),
        line(4, '14:03:28', 'ERROR', 'Health check failed after 30s'),
        line(5, '14:03:29', 'ERROR', 'Deployment marked as failed'),
      ]
  }
}
