import { api } from '@/services/api'
import { toAlert, type AlertDto } from '@/services/adapters'
import type { Alert } from '@/types'

export async function getAlerts(): Promise<Alert[]> {
  return (await api<AlertDto[]>('/alerts')).map(toAlert)
}
export async function markAlertRead(id: string, read = true): Promise<void> {
  await api<AlertDto>(`/alerts/${encodeURIComponent(id)}/read`, { method: 'PATCH', body: { read } })
}
export async function markAllAlertsRead(): Promise<void> {
  await api<void>('/alerts/read-all', { method: 'POST' })
}
