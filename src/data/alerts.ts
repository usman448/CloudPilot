import type { Alert } from '@/types'

export const alerts: Alert[] = [
  { id: 'al-1', title: 'Deployment failed', source: 'Task Management App · dep-2839', severity: 'Critical', when: '41 min ago', read: false },
  { id: 'al-2', title: 'Application unhealthy', source: 'Task Management App · /api/health', severity: 'Critical', when: '44 min ago', read: false },
  { id: 'al-3', title: 'High CPU usage', source: 'Cloud API · Production', severity: 'Warning', when: '3 h ago', read: true },
  { id: 'al-4', title: 'Deployment failed', source: 'E-Commerce Platform · dep-2831', severity: 'Critical', when: 'Yesterday', read: true },
]
