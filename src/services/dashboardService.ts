import { api } from '@/services/api'
import { toDeployment, type DeploymentDto } from '@/services/adapters'
import type { DashboardData, TimeSeriesPoint } from '@/types'

type DashboardDto = Omit<DashboardData, 'successRate' | 'recentDeployments'> & {
  successRate: { label: string; points: Array<{ at: string; value: number }> }
  recentDeployments: DeploymentDto[]
}

/** One call: GET /api/dashboard returns real statistics computed from the database. */
export async function getDashboardData(): Promise<DashboardData> {
  const d = await api<DashboardDto>('/dashboard')
  const points: TimeSeriesPoint[] = d.successRate.points.map((p) => ({
    label: new Date(p.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    value: p.value,
  }))
  return { ...d, successRate: { label: d.successRate.label, points }, recentDeployments: d.recentDeployments.map(toDeployment) }
}
