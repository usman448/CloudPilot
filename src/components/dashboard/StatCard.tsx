import type { CSSProperties } from 'react'
import MetricChart from '@/components/monitoring/MetricChart'
import StatusBadge from '@/components/ui/StatusBadge'
import { useChartColors } from '@/hooks/useChartColors'
import type { StatCardData } from '@/types'

/** Which colour token paints each accent's chart line and glow. */
const accentVar = { accent: '--accent', success: '--success', danger: '--danger', info: '--info' } as const

export default function StatCard({ label, value, badge, badgeTone, accent, series }: StatCardData) {
  const colors = useChartColors()
  const lineColor = { accent: colors.line, success: colors.success, danger: colors.danger, info: colors.teal }[accent]
  const points = series.map((v, i) => ({ label: String(i), value: v }))

  return (
    // --glow feeds the .card-stat inset glow defined in index.css
    <div className="card-glow card-stat lift" style={{ '--glow': `var(${accentVar[accent]})` } as CSSProperties}>
      <div className="flex items-start justify-between gap-2">
        <span className="text-muted">{label}</span>
        <StatusBadge label={badge} tone={badgeTone} />
      </div>
      <div className="my-1.5 text-[26px] font-bold">{value}</div>
      <MetricChart data={points} color={lineColor} height={44} compact />
    </div>
  )
}
