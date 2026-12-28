import type { WorkspaceSettings } from '@/types'

export const defaultSettings: WorkspaceSettings = {
  workspaceName: 'Company',
  githubOrg: 'company',
  awsRegion: 'ap-south-1',
  dockerRegistry: 'registry.company.dev',
  autoRollback: true,
  requireTwoFactor: true,
}
