import {
  Activity, Bell, FolderGit2, Layers, LayoutDashboard, Rocket, ScrollText, Settings, Users,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
}

/** The sidebar is generated from this list, so adding a page = adding one line. */
export const navItems: NavItem[] = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Projects', to: '/projects', icon: FolderGit2 },
  { label: 'Deployments', to: '/deployments', icon: Rocket },
  { label: 'Environments', to: '/environments', icon: Layers },
  { label: 'Monitoring', to: '/monitoring', icon: Activity },
  { label: 'Logs', to: '/logs', icon: ScrollText },
  { label: 'Alerts', to: '/alerts', icon: Bell },
  { label: 'Team Members', to: '/team', icon: Users },
  { label: 'Settings', to: '/settings', icon: Settings },
]

/** URL segment -> breadcrumb text */
export const breadcrumbLabels: Record<string, string> = {
  dashboard: 'Overview',
  projects: 'Projects',
  deployments: 'Deployments',
  environments: 'Environments',
  monitoring: 'Monitoring',
  logs: 'Logs',
  alerts: 'Alerts',
  team: 'Team Members',
  settings: 'Settings',
}
