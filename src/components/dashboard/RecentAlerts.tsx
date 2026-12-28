import { Link } from 'react-router-dom'
import StatusDot from '@/components/ui/StatusDot'
import type { AlertSummary } from '@/types'

export default function RecentAlerts({ alerts }: { alerts: AlertSummary[] }) {
  return (
    <section className="card">
      <h3 className="mb-2.5 text-sm font-semibold">Recent alerts</h3>
      <ul className="flex flex-col gap-2">
        {alerts.map((a) => (
          <li key={a.id}>
            <Link to="/alerts" className="flex items-center gap-2.5 hover:underline">
              <StatusDot tone={a.severity === 'Critical' ? 'danger' : 'warning'} />
              {a.text}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
