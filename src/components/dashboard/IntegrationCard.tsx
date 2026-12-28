import StatusBadge from '@/components/ui/StatusBadge'
import type { IntegrationStatus } from '@/types'

export default function IntegrationCard({ title, detail, status }: IntegrationStatus) {
  return (
    <section className="card lift flex items-center justify-between gap-3">
      <div>
        <div className="font-semibold">{title}</div>
        <div className="text-muted">{detail}</div>
      </div>
      <StatusBadge label={status} tone="success" />
    </section>
  )
}
