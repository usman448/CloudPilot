import { useEffect } from 'react'
import { useBreadcrumbContext } from '@/context/BreadcrumbContext'

/** A detail page calls this with its name:  useBreadcrumbLabel(project?.name) */
export function useBreadcrumbLabel(label: string | undefined): void {
  const { setDynamicLabel } = useBreadcrumbContext()
  useEffect(() => {
    setDynamicLabel(label ?? null)
    return () => setDynamicLabel(null)
  }, [label, setDynamicLabel])
}
