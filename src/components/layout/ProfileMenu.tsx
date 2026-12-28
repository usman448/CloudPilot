import { LogOut, Settings, Users } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Avatar from '@/components/ui/Avatar'
import Dropdown from '@/components/ui/Dropdown'
import { useAuth } from '@/context/AuthContext'
import { notify } from '@/utils/notify'

export default function ProfileMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const items = [
    { label: 'Settings', icon: Settings, onClick: () => navigate('/settings') },
    { label: 'Team members', icon: Users, onClick: () => navigate('/team') },
    {
      label: 'Sign out',
      icon: LogOut,
      onClick: () => { void logout().then(() => { notify.success('Signed out'); navigate('/login') }) },
    },
  ]

  return (
    <Dropdown
      panelClassName="w-56"
      trigger={({ open, toggle }) => (
        <button type="button" onClick={toggle} aria-haspopup="menu" aria-expanded={open} aria-label="Open profile menu" className="flex rounded-full transition-transform hover:scale-105">
          <Avatar size={42} />
        </button>
      )}
    >
      {({ close }) => (
        <div>
          <div className="border-b border-line px-4 py-3">
            <div className="font-semibold">{user?.name}</div>
            <div className="text-[12px] text-muted">{user?.email}</div>
          </div>
          {items.map(({ label, icon: Icon, onClick }) => (
            <button
              key={label}
              type="button"
              role="menuitem"
              onClick={() => { close(); onClick() }}
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left menu-item"
            >
              <Icon size={15} className="text-muted" /> {label}
            </button>
          ))}
        </div>
      )}
    </Dropdown>
  )
}
