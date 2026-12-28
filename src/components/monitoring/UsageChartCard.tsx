import MetricChart from '@/components/monitoring/MetricChart'
import type { TimeSeriesPoint } from '@/types'

interface UsageChartCardProps {
  title: string
  data: TimeSeriesPoint[]
  color: string
  gridColor: string
}

/** A card with a title and a percentage area chart (used for CPU and Memory usage). */
export default function UsageChartCard({ title, data, color, gridColor }: UsageChartCardProps) {
  const latest = data[data.length - 1]
  return (
    <section className="card">
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      {latest && <p className="sr-only">Latest value {latest.value}%</p>}
      <MetricChart data={data} color={color} gridColor={gridColor} height={190} unit="%" yDomain={[0, 100]} />
    </section>
  )
}
