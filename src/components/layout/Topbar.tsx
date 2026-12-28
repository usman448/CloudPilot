import { Menu } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import Breadcrumbs from '@/components/layout/Breadcrumbs'
import NotificationPanel from '@/components/layout/NotificationPanel'
import ProfileMenu from '@/components/layout/ProfileMenu'
import ThemeToggle from '@/components/layout/ThemeToggle'
import SearchBar from '@/components/ui/SearchBar'

interface TopbarProps {
  onMenuClick: () => void
}

export default function Topbar({ onMenuClick }: TopbarProps) {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  // Global search: jump to Deployments for things that look like "dep-2841", otherwise to Projects.
  // Both pages read ?q= from the URL and fill their own search box.
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    if (q) navigate(`${/^dep/i.test(q) ? '/deployments' : '/projects'}?q=${encodeURIComponent(q)}`)
    setQuery('')
  }

  return (
    <header className="relative z-30 flex h-[68px] shrink-0 items-center gap-3 border-b border-[color:var(--topbar-border)] bg-[color:var(--topbar-surface)] px-4 [box-shadow:var(--topbar-shadow)] backdrop-blur-xl lg:px-6">
      <button type="button" onClick={onMenuClick} aria-label="Open menu" className="icon-btn lg:hidden">
        <Menu size={20} />
      </button>
      <Breadcrumbs />
      <div className="flex-1" />
      <form onSubmit={handleSubmit} className="hidden w-[320px] sm:block">
        <SearchBar value={query} onChange={setQuery} shape="search" placeholder="Search projects, deployments..." />
      </form>
      <ThemeToggle />
      <NotificationPanel />
      <ProfileMenu />
    </header>
  )
}
