import MetricChart from '@/components/monitoring/MetricChart'
import StatusBadge from '@/components/ui/StatusBadge'
import { useChartColors } from '@/hooks/useChartColors'
import type { TimeSeriesPoint } from '@/types'

interface SuccessRateChartProps {
  label: string
  points: TimeSeriesPoint[]
}

export default function SuccessRateChart({ label, points }: SuccessRateChartProps) {
  const { feature } = useChartColors() // this card is a "feature" card, so it uses feature colours
  return (
    <section className="card-feature">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Deployment success rate</h3>
        <StatusBadge label={label} tone="success" />
      </div>
      <MetricChart data={points} color={feature.line} gridColor={feature.grid} height={190} unit="%" yDomain={[92, 98]} />
    </section>
  )
}
