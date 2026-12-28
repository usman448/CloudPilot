import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useBreadcrumbContext } from '@/context/BreadcrumbContext'
import { breadcrumbLabels } from '@/utils/navigation'

/** Puts the current page in the browser tab title: "Deployments · CloudPilot". */
export function usePageTitle(): void {
  const { pathname } = useLocation()
  const { dynamicLabel } = useBreadcrumbContext()

  useEffect(() => {
    const segments = pathname.split('/').filter(Boolean)
    const last = segments[segments.length - 1]
    const label = last ? (breadcrumbLabels[last] ?? dynamicLabel ?? last) : 'Overview'
    document.title = `${label} · CloudPilot`
  }, [pathname, dynamicLabel])
}
