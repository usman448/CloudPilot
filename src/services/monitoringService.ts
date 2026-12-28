import { api } from '@/services/api'
import type { HealthCheckResult, HealthStatus, MetricSummary, MonitoringSnapshot } from '@/types'

interface MonitoringDto {
  target: string
  status: HealthStatus
  metrics: { cpu: number; memory: number; disk: number; responseMs: number; uptimePercent: number }
  cpu: Array<{ at: string; value: number }>
  memory: Array<{ at: string; value: number }>
  healthChecks: HealthCheckResult[]
  refreshedAt: string
  /** docker = real numbers read from the running container; simulated = demo numbers */
  source?: 'docker' | 'simulated'
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const clock = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

function toSnapshot(d: MonitoringDto, refreshedAt: number): MonitoringSnapshot {
  const m = d.metrics
  const metrics: MetricSummary[] = [
    { label: 'CPU', display: `${m.cpu}%`, percent: m.cpu },
    { label: 'Memory', display: `${m.memory}%`, percent: m.memory },
    { label: 'Disk', display: `${m.disk}%`, percent: m.disk },
    // The response bar is "how much of a 600 ms budget is used"
    { label: 'Response', display: `${m.responseMs} ms`, percent: clamp(Math.round(m.responseMs / 6), 2, 100) },
    { label: 'Uptime', display: `${m.uptimePercent}%`, percent: m.uptimePercent },
  ]
  return {
    target: d.target,
    status: d.status,
    metrics,
    cpu: d.cpu.map((p) => ({ label: clock(p.at), value: p.value })),
    memory: d.memory.map((p) => ({ label: clock(p.at), value: p.value })),
    healthChecks: d.healthChecks,
    refreshedAt,
    source: d.source ?? 'simulated',
  }
}

// With EXECUTOR=docker the backend stores REAL numbers (docker stats + an HTTP probe); otherwise demo numbers.
export async function getMonitoring(): Promise<MonitoringSnapshot> {
  const d = await api<MonitoringDto>('/monitoring')
  return toSnapshot(d, Date.parse(d.refreshedAt))
}

export async function refreshMonitoring(): Promise<MonitoringSnapshot> {
  return toSnapshot(await api<MonitoringDto>('/monitoring/refresh', { method: 'POST' }), Date.now())
}
