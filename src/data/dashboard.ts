import type { AlertSummary, IntegrationStatus, StatCardData, TimeSeriesPoint } from '@/types'

export const dashboardSummary = '4 projects and 7 live apps. Deployments are 3.4% more reliable than last week.'
export const liveVersion = 'v1.8.4'

export const stats: StatCardData[] = [
  { id: 'projects', label: 'Total Projects', value: '4', badge: '+1', badgeTone: 'success', accent: 'accent', series: [2, 2, 3, 3, 4, 4] },
  { id: 'successful', label: 'Successful Deployments', value: '128', badge: '+12%', badgeTone: 'success', accent: 'success', series: [8, 13, 11, 19, 16, 24, 21] },
  { id: 'failed', label: 'Failed Deployments', value: '9', badge: '-3%', badgeTone: 'success', accent: 'danger', series: [14, 12, 12, 10, 8, 8, 6] },
  { id: 'apps', label: 'Active Applications', value: '7', badge: 'Live', badgeTone: 'success', accent: 'info', series: [8, 8, 12, 12, 15, 15] },
]

const successRates = [93.1, 94.8, 94.2, 95.9, 95.4, 96.5, 96.1, 97.0, 95.8, 96.6, 97.4, 97.0, 96.8, 96.8]
export const successRatePoints: TimeSeriesPoint[] = successRates.map((value, i) => ({
  label: `Nov ${16 + i}`,
  value,
}))
export const successRateLabel = '96.2% · last 14 days'

export const recentAlertSummaries: AlertSummary[] = [
  { id: 'ra-1', text: 'Health check failed · Task App', severity: 'Critical' },
  { id: 'ra-2', text: 'CPU above 80% · Cloud API', severity: 'Warning' },
]

export const integration: IntegrationStatus = {
  title: 'GitHub connected',
  detail: '3 repositories synced',
  status: 'Active',
}
