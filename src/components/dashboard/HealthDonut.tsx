interface HealthDonutProps {
  healthy: number
  total: number
}

const RADIUS = 15
const CIRCUMFERENCE = 2 * Math.PI * RADIUS // length of the circle's outline

/** Ring showing healthy/total. A stroke-dasharray paints only part of the outline. */
export default function HealthDonut({ healthy, total }: HealthDonutProps) {
  const filled = total === 0 ? 0 : (healthy / total) * CIRCUMFERENCE
  return (
    <svg width="56" height="56" viewBox="0 0 36 36" aria-hidden="true">
      <circle cx="18" cy="18" r={RADIUS} fill="none" strokeWidth="4" className="stroke-muted/30" />
      <circle
        cx="18" cy="18" r={RADIUS} fill="none" strokeWidth="4" strokeLinecap="round"
        strokeDasharray={`${filled} ${CIRCUMFERENCE}`} transform="rotate(-90 18 18)" className="stroke-success"
      />
    </svg>
  )
}
