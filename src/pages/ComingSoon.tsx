import PageHeader from '@/components/ui/PageHeader'

interface ComingSoonProps {
  title: string
  subtitle: string
  /** Custom message; defaults to a generic "not built yet" text */
  note?: string
}

/** Placeholder body for a sidebar item that has no mockup screen yet, so its route still works. */
export default function ComingSoon({ title, subtitle, note = 'This screen is not built yet.' }: ComingSoonProps) {
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <div className="card text-muted">{note}</div>
    </>
  )
}
