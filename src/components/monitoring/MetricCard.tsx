import type { MetricSummary } from '@/types'

/** One number with a progress bar underneath: "CPU 42%". The bar width is `percent`. */
export default function MetricCard({ metric }: { metric: MetricSummary }) {
  return (
    <div className="card lift">
      <div className="text-muted">{metric.label}</div>
      <div className="mb-2.5 mt-1 text-2xl font-semibold leading-tight">{metric.display}</div>
      <div className="meter" role="progressbar" aria-label={metric.label} aria-valuenow={Math.round(metric.percent)} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ width: `${metric.percent}%` }} />
      </div>
    </div>
  )
}
