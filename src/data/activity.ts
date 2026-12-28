import type { ActivityItem } from '@/types'

/** Activity feed per project id. Later: GET /api/projects/:id/activity */
export const activityByProject: Record<string, ActivityItem[]> = {
  'cloud-api': [
    { id: 'a-1', text: 'Sara deployed v1.8.4', when: '2 min ago' },
    { id: 'a-2', text: 'Ali changed branch rules', when: 'Yesterday' },
    { id: 'a-3', text: 'Health check updated', when: 'Mon' },
  ],
  ecommerce: [
    { id: 'a-4', text: 'Ali started deployment v3.2.0', when: '6 min ago' },
    { id: 'a-5', text: 'Usman deployed v3.1.9', when: 'Yesterday' },
    { id: 'a-6', text: 'Docker registry credentials rotated', when: 'Tue' },
  ],
  portfolio: [
    { id: 'a-7', text: 'Sara deployed v2.1.1', when: '2 h ago' },
    { id: 'a-8', text: 'Workflow pages.yml updated', when: 'Last week' },
  ],
  'task-manager': [
    { id: 'a-9', text: 'Usman’s deployment v0.9.7 failed', when: '41 min ago' },
    { id: 'a-10', text: 'Health check started failing', when: '44 min ago' },
    { id: 'a-11', text: 'Branch develop protected', when: 'Mon' },
  ],
}
