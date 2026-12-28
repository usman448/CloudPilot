import type { HealthCheckResult } from '@/types'
import { cn } from '@/utils/cn'

/** One coloured block per health check (green = passed, red = failed). Hover a block for details. */
export default function HealthCheckStrip({ checks }: { checks: HealthCheckResult[] }) {
  const failed = checks.filter((c) => !c.healthy).length
  return (
    <div>
      <p className="sr-only">{checks.length - failed} of {checks.length} checks passed.</p>
      <div className="flex gap-[3px]" role="list" aria-label="Health checks, oldest first">
        {checks.map((c) => (
          <span
            key={c.minutesAgo}
            role="listitem"
            title={`${c.minutesAgo === 0 ? 'Just now' : `${c.minutesAgo} min ago`} · ${c.healthy ? 'healthy' : 'failed'}`}
            className={cn('h-7 min-w-0 flex-1 rounded-[5px]', c.healthy ? 'bg-success' : 'bg-danger')}
          />
        ))}
      </div>
    </div>
  )
}
