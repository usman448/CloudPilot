import { useId } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { TimeSeriesPoint } from '@/types'

interface MetricChartProps {
  data: TimeSeriesPoint[]
  /** A real colour string, from useChartColors() */
  color: string
  height?: number
  /** Compact = tiny sparkline: no grid, no tooltip */
  compact?: boolean
  gridColor?: string
  /** Unit shown in the tooltip, e.g. "%" */
  unit?: string
  yDomain?: [number | string, number | string]
}

/** Smooth-edged area chart used for sparklines, success rate, CPU and memory. */
export default function MetricChart({
  data, color, height = 120, compact = false, gridColor, unit = '', yDomain = ['auto', 'auto'],
}: MetricChartProps) {
  // Each chart needs its own gradient id, otherwise charts would share one gradient.
  const gradientId = `fill-${useId().replace(/[^a-zA-Z0-9]/g, '')}`

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        {!compact && <CartesianGrid vertical={false} stroke={gridColor} strokeDasharray="3 3" />}
        <XAxis dataKey="label" hide />
        <YAxis hide domain={yDomain} />
        {!compact && (
          <Tooltip
            cursor={{ stroke: color, strokeOpacity: 0.4 }}
            formatter={(value) => `${value}${unit}`}
            separator=""
            contentStyle={{
              background: 'rgb(var(--surface))', border: '1px solid rgb(var(--line))',
              borderRadius: 12, color: 'rgb(var(--fg))', fontSize: 12,
            }}
            labelStyle={{ color: 'rgb(var(--muted))' }}
            itemStyle={{ color: 'rgb(var(--fg))' }}
          />
        )}
        <Area
          type="linear" dataKey="value" stroke={color} strokeWidth={2}
          fill={`url(#${gradientId})`} isAnimationActive={false} dot={false} activeDot={!compact}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
