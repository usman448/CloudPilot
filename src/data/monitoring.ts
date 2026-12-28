import type { HealthCheckResult, TimeSeriesPoint } from '@/types'

export const monitoringTarget = 'Cloud API · Production'

/** Starting numbers for the (simulated) live metrics. */
export const baselineMetrics = { cpu: 42, memory: 68, disk: 54, responseMs: 182, uptime: 99.98 }

const labels = ['13:10', '13:15', '13:20', '13:25', '13:30', '13:35', '13:40', '13:45', '13:50', '13:55', '14:00']

const toSeries = (values: number[]): TimeSeriesPoint[] => values.map((value, i) => ({ label: labels[i + labels.length - values.length], value }))

// The CPU peak (82%) is the same event as the "CPU above 80% · Cloud API" alert.
export const cpuSeries = toSeries([12, 22, 38, 30, 82, 64, 55, 46, 36, 52, 42])
export const memorySeries = toSeries([8, 14, 26, 48, 42, 64, 76, 58, 68, 68])

/** 60 checks, one per minute. Two failures about 42 minutes ago, like the mockup. */
export const healthChecks: HealthCheckResult[] = Array.from({ length: 60 }, (_, i) => ({
  minutesAgo: 59 - i,
  healthy: i !== 17 && i !== 18,
}))
