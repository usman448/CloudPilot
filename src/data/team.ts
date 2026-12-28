import type { Role } from '@/types'

/** What each role is allowed to do. Shown as a hint in the role forms. */
export const ROLE_OPTIONS: ReadonlyArray<{ role: Role; description: string }> = [
  { role: 'Admin', description: 'Full access, including settings and team members.' },
  { role: 'Developer', description: 'Can deploy, roll back and view everything.' },
  { role: 'Viewer', description: 'Read-only access to projects, logs and alerts.' },
]
