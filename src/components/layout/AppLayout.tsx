import { Suspense, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '@/components/layout/Sidebar'
import Aurora from '@/components/ui/Aurora'
import Topbar from '@/components/layout/Topbar'
import { BreadcrumbProvider } from '@/context/BreadcrumbContext'
import Skeleton from '@/components/ui/Skeleton'
import { usePageTitle } from '@/hooks/usePageTitle'

/** Shown inside the frame while a page's code downloads (usually a fraction of a second). */
function PageLoader() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading page">
      <Skeleton className="h-[110px] rounded-card" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[130px] rounded-card" />)}
      </div>
      <Skeleton className="h-[240px] rounded-card" />
    </div>
  )
}

/** The inner frame. It lives inside <BreadcrumbProvider> so hooks here can read breadcrumb labels. */
function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  usePageTitle()

  // After every navigation: close the mobile drawer and start the new page at the top.
  useEffect(() => {
    setMenuOpen(false)
    mainRef.current?.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <div className="relative flex h-full overflow-hidden bg-app">
      <Aurora />
      {/* Keyboard users: first Tab shows this link, so they can skip the whole sidebar. */}
      <a
        href="#main-content"
        onClick={(e) => { e.preventDefault(); mainRef.current?.focus() }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-btn focus:bg-surface focus:px-3 focus:py-2 focus:text-fg focus:shadow-modal"
      >
        Skip to main content
      </a>
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <Topbar onMenuClick={() => setMenuOpen(true)} />
        <main id="main-content" ref={mainRef} tabIndex={-1} className="flex-1 overflow-y-auto p-4 outline-none lg:p-6">
          {/* max-w stops cards stretching absurdly wide on very large monitors */}
          {/* key = path: every navigation replays the entrance animation. page-enter staggers the page's top-level blocks. */}
          <div key={pathname} className="page-enter mx-auto w-full max-w-[1400px]">
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  )
}

/** The frame around every logged-in page: sidebar + topbar + the page itself (<Outlet />). */
export default function AppLayout() {
  return (
    <BreadcrumbProvider>
      <AppShell />
    </BreadcrumbProvider>
  )
}
