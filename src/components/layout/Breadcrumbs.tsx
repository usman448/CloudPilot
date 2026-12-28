import { Link, useLocation } from 'react-router-dom'
import { useBreadcrumbContext } from '@/context/BreadcrumbContext'
import { breadcrumbLabels } from '@/utils/navigation'

interface Crumb {
  label: string
  to: string
}

/** Builds "CloudPilot / Projects / Cloud API" from the current URL. */
export default function Breadcrumbs() {
  const { pathname } = useLocation()
  const { dynamicLabel } = useBreadcrumbContext()

  const segments = pathname.split('/').filter(Boolean)
  const crumbs: Crumb[] = segments.map((segment, index) => ({
    // Known segment -> friendly label. Unknown (an id) -> the page's own name, or the raw id.
    label: breadcrumbLabels[segment] ?? dynamicLabel ?? segment,
    to: '/' + segments.slice(0, index + 1).join('/'),
  }))

  return (
    <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1 truncate text-muted sm:flex">
      <Link to="/dashboard" className="hover:text-fg">CloudPilot</Link>
      {crumbs.map((crumb, i) => {
        const isLast = i === crumbs.length - 1
        return (
          <span key={crumb.to} className="flex items-center gap-1">
            <span aria-hidden="true">/</span>
            {isLast ? (
              <span className="text-fg" aria-current="page">{crumb.label}</span>
            ) : (
              <Link to={crumb.to} className="hover:text-fg">{crumb.label}</Link>
            )}
          </span>
        )
      })}
    </nav>
  )
}
