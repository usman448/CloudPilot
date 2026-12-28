import { api } from '@/services/api'
import type { WorkspaceSettings } from '@/types'

export const getSettings = (): Promise<WorkspaceSettings> => api<WorkspaceSettings>('/settings')

// Admin only (enforced by the backend). Secrets are never stored here.
export const saveSettings = (settings: WorkspaceSettings): Promise<WorkspaceSettings> =>
  api<WorkspaceSettings>('/settings', { method: 'PUT', body: settings })
