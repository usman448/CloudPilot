import { useMemo } from 'react'
import { useTheme } from '@/context/ThemeContext'

export interface ChartColors {
  line: string
  /** A second line colour so two charts side by side can be told apart */
  lineAlt: string
  success: string
  danger: string
  teal: string
  grid: string
  axis: string
  /** Colours for charts that sit on a "feature" card (dark green in light mode) */
  feature: { line: string; grid: string; axis: string }
}

const read = (name: string): string => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

/**
 * Recharts needs real colour strings, not CSS classes. This reads them from the
 * SAME CSS variables the rest of the app uses, and re-reads when the theme changes.
 */
export function useChartColors(): ChartColors {
  const { theme } = useTheme()
  // `theme` is in the dependency list on purpose: new theme -> read the variables again.
  return useMemo(
    () => ({
      line: read('--chart-line'),
      lineAlt: read('--chart-line-alt'),
      success: read('--chart-success'),
      danger: read('--chart-danger'),
      teal: read('--chart-teal'),
      grid: read('--chart-grid'),
      axis: `rgb(${read('--muted')})`,
      feature: { line: read('--feature-chart-line'), grid: read('--feature-grid'), axis: read('--feature-axis') },
    }),
    [theme],
  )
}
