import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

interface BreadcrumbContextValue {
  /** Name for the last crumb when the URL only has an id (e.g. "Cloud API" for /projects/cloud-api) */
  dynamicLabel: string | null
  setDynamicLabel: (label: string | null) => void
}

const BreadcrumbContext = createContext<BreadcrumbContextValue | null>(null)

export function BreadcrumbProvider({ children }: { children: ReactNode }) {
  const [dynamicLabel, setDynamicLabel] = useState<string | null>(null)
  const value = useMemo(() => ({ dynamicLabel, setDynamicLabel }), [dynamicLabel])
  return <BreadcrumbContext.Provider value={value}>{children}</BreadcrumbContext.Provider>
}

export function useBreadcrumbContext(): BreadcrumbContextValue {
  const ctx = useContext(BreadcrumbContext)
  if (!ctx) throw new Error('useBreadcrumbContext must be used inside <BreadcrumbProvider>')
  return ctx
}
