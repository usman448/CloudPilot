import type { Deployment } from '@/types'

/** Newest first. Commit hashes and image tags follow real GitHub / Docker conventions. */
export const deployments: Deployment[] = [
  { id: 'dep-2841', projectId: 'cloud-api', projectName: 'Cloud API', environment: 'Production', commit: 'a3f9c21', imageTag: 'cloud-api:v1.8.4', status: 'Successful', initiatedBy: 'Sara Khan', when: '2 min ago', previousImageTag: 'cloud-api:v1.8.3' },
  { id: 'dep-2840', projectId: 'ecommerce', projectName: 'E-Commerce Platform', environment: 'Production', commit: '7bd01e4', imageTag: 'ecommerce:v3.2.0', status: 'Running', initiatedBy: 'Ali Raza', when: '6 min ago', previousImageTag: 'ecommerce:v3.1.9' },
  { id: 'dep-2839', projectId: 'task-manager', projectName: 'Task Management App', environment: 'Development', commit: 'c4e88a0', imageTag: 'task-app:v0.9.7', status: 'Failed', initiatedBy: 'Usman Khan', when: '41 min ago', previousImageTag: 'task-app:v0.9.6' },
  { id: 'dep-2838', projectId: 'portfolio', projectName: 'Portfolio Website', environment: 'Development', commit: '1f2a9d3', imageTag: 'portfolio:v2.1.1', status: 'Successful', initiatedBy: 'Sara Khan', when: '2 h ago', previousImageTag: 'portfolio:v2.1.0' },
  { id: 'dep-2837', projectId: 'cloud-api', projectName: 'Cloud API', environment: 'Production', commit: 'e90b7f6', imageTag: 'cloud-api:v1.8.3', status: 'Queued', initiatedBy: 'Ali Raza', when: '3 h ago', previousImageTag: 'cloud-api:v1.8.2' },
  { id: 'dep-2836', projectId: 'ecommerce', projectName: 'E-Commerce Platform', environment: 'Production', commit: '58ac3b1', imageTag: 'ecommerce:v3.1.9', status: 'Successful', initiatedBy: 'Usman Khan', when: 'Yesterday', previousImageTag: 'ecommerce:v3.1.8' },
  { id: 'dep-2822', projectId: 'cloud-api', projectName: 'Cloud API', environment: 'Production', commit: '8c1d0ab', imageTag: 'cloud-api:v1.8.2', status: 'Successful', initiatedBy: 'Sara Khan', when: 'Mon', previousImageTag: 'cloud-api:v1.8.1' },
  { id: 'dep-2815', projectId: 'cloud-api', projectName: 'Cloud API', environment: 'Production', commit: '2e7f5d9', imageTag: 'cloud-api:v1.8.1', status: 'Failed', initiatedBy: 'Ali Raza', when: 'Last week', previousImageTag: 'cloud-api:v1.8.0' },
]
