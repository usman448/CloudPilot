import { ChevronRight, X } from 'lucide-react'
import { useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'
import Avatar from '@/components/ui/Avatar'
import Logo from '@/components/layout/Logo'
import { useAuth } from '@/context/AuthContext'
import { navItems } from '@/utils/navigation'
import { cn } from '@/utils/cn'

interface SidebarProps {
  /** Only matters on small screens, where the sidebar is a slide-in drawer */
  open: boolean
  onClose: () => void
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { user } = useAuth()

  // Escape closes the mobile drawer.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <>
      {open && <div className="modal-backdrop fixed inset-0 z-30 lg:hidden" onClick={onClose} aria-hidden="true" />}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-[240px] flex-col gap-1 border-r border-white/10 bg-sidebar px-3 py-[18px] text-sidebar-fg shadow-[8px_0_40px_-12px_rgba(0,0,0,0.45)] backdrop-blur-2xl backdrop-saturate-150 transition-[transform,visibility] duration-300 lg:relative lg:z-20',
          'lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full max-lg:invisible', // invisible = links can't be reached with Tab while hidden
        )}
      >
        <div className="flex items-center justify-between px-2 pb-[18px]">
          <Logo />
          <button type="button" onClick={onClose} aria-label="Close menu" className="text-sidebar-muted hover:text-sidebar-fg lg:hidden">
            <X size={18} />
          </button>
        </div>

        <nav className="flex flex-col gap-1" aria-label="Main navigation">
          {navItems.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              /* NavLink gives us isActive from the current URL, no manual tracking */
              className={({ isActive }) =>
                cn(
                  'group relative flex items-center gap-3 rounded-[14px] px-3.5 py-[11px] text-[14px] transition-all duration-300',
                  isActive
                    ? 'bg-nav-active font-semibold text-[color:var(--nav-active-fg)] shadow-nav'
                    : 'text-sidebar-fg/75 hover:translate-x-1 hover:bg-white/10 hover:text-sidebar-fg hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]',
                )
              }
            >
              <Icon size={18} strokeWidth={1.7} aria-hidden="true" className="transition-transform duration-300 group-hover:scale-125 group-hover:-rotate-6" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Small encouragement card: only when the window is tall enough to spare the room */}
        <div className="relative mt-auto hidden overflow-hidden rounded-[18px] border border-white/10 bg-white/[0.06] p-4 [@media(min-height:800px)]:block">
          <svg className="pointer-events-none absolute -right-3 -top-1 h-24 w-24 opacity-40" viewBox="0 0 100 100" fill="none" aria-hidden="true">
            <path d="M70 90C35 85 15 60 20 20c35 3 58 22 50 70Z" fill="#E8A5A0" />
            <path d="M70 90C60 65 45 45 20 20" stroke="#1E3F3C" strokeWidth="1.5" opacity=".5" />
          </svg>
          <div className="relative">
            <div className="text-[22px] leading-none text-blush">“</div>
            <p className="mt-1 text-[13px] leading-snug text-sidebar-fg/90">Deploy small,<br />deploy often.</p>
            <p className="mt-2 text-[11px] text-sidebar-muted">— a DevOps proverb</p>
          </div>
        </div>

        <Link
          to="/settings"
          className="mt-3 flex items-center gap-3 rounded-[16px] border border-white/10 bg-white/[0.06] p-2.5 transition hover:bg-white/10 max-lg:mt-auto"
          aria-label="Open settings"
        >
          <Avatar size={38} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[14px] font-semibold">{user?.name}</div>
            <div className="text-[12px] text-sidebar-muted">{user?.role}</div>
          </div>
          <ChevronRight size={16} className="text-sidebar-muted" aria-hidden="true" />
        </Link>
      </aside>
    </>
  )
}
