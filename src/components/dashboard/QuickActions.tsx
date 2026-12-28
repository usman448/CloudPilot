import { Activity, FolderPlus, Rocket, ScrollText, UserPlus, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'

interface QuickAction {
  label: string
  to: string
  icon: LucideIcon
  /** Pastel tile colour (tokens, so it also works in the dark theme) */
  tile: string
}

const actions: QuickAction[] = [
  { label: 'New project', to: '/projects', icon: FolderPlus, tile: 'bg-danger-soft' },
  { label: 'Deployments', to: '/deployments', icon: Rocket, tile: 'bg-success-soft' },
  { label: 'Invite member', to: '/team', icon: UserPlus, tile: 'bg-violet-soft' },
  { label: 'View logs', to: '/logs', icon: ScrollText, tile: 'bg-warning-soft' },
  { label: 'Monitoring', to: '/monitoring', icon: Activity, tile: 'bg-info-soft' },
]

/** Row of one-click shortcuts, like the reference design's "quick actions" strip. */
export default function QuickActions() {
  return (
    <nav className="card" aria-label="Quick actions">
      <ul className="grid grid-cols-2 gap-x-2 gap-y-4 sm:grid-cols-3 lg:grid-cols-5">
        {actions.map(({ label, to, icon: Icon, tile }) => (
          <li key={label}>
            <Link to={to} className="tile-link flex flex-col items-center gap-2.5 rounded-[16px] py-1 text-center">
              <span className={`tile ${tile}`}><Icon size={22} strokeWidth={1.6} className="text-fg" aria-hidden="true" /></span>
              <span className="tile-label text-[12.5px] text-muted transition-colors">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
