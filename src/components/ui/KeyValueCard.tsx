import type { ReactNode } from 'react'

export interface KeyValueRow {
  label: string
  value: ReactNode
  /** Show the value in a monospace font (hosts, branches, file names) */
  mono?: boolean
}

export default function KeyValueCard({ title, rows }: { title: string; rows: KeyValueRow[] }) {
  return (
    <section className="card">
      <h3 className="mb-2.5 text-sm font-semibold">{title}</h3>
      <dl>
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4 border-b border-line/70 py-2.5 last:border-b-0">
            <dt className="text-muted">{row.label}</dt>
            <dd className={row.mono ? 'break-all text-right font-mono text-xs' : 'text-right'}>{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
