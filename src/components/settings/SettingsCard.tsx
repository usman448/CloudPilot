import type { ReactNode } from 'react'

/** A titled card that holds one group of settings. */
export default function SettingsCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card">
      <h3 className="mb-2.5 text-sm font-semibold">{title}</h3>
      {children}
    </section>
  )
}
