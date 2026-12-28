import HealthDonut from '@/components/dashboard/HealthDonut'
import StatusDot from '@/components/ui/StatusDot'
import type { AppHealthItem } from '@/types'

/** Uptime like 99.98%, or the word "Unhealthy" for failing apps (matches the mockup). */
const rightLabel = (item: AppHealthItem): string =>
  item.health === 'Unhealthy' ? 'Unhealthy' : `${item.uptimePercent}%`

export default function ApplicationHealth({ items }: { items: AppHealthItem[] }) {
  const healthy = items.filter((i) => i.health === 'Healthy').length

  return (
    <section className="card-feature">
      <h3 className="mb-2.5 text-sm font-semibold">Application health</h3>
      <div className="mb-1.5 flex items-center gap-3.5">
        <HealthDonut healthy={healthy} total={items.length} />
        <div>
          <div className="text-[26px] font-bold leading-tight">{healthy} of {items.length}</div>
          <div className="text-muted">apps healthy</div>
        </div>
      </div>
      <ul>
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between py-[3px]">
            <span className="flex items-center gap-2.5">
              <StatusDot tone={item.health === 'Healthy' ? 'success' : 'danger'} />
              {item.name}
            </span>
            <span className="text-muted">{rightLabel(item)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
