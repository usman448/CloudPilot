/**
 * The animated flow on the sign-in screens:
 *   GitHub -> Build -> AWS EC2
 *          -> Docker -> Healthy
 * Dashed lines flow, small "packets" travel along them, nodes float and "Healthy" pulses.
 * Colours come from tokens (--node-fill, --node-line, Tailwind fill-*), so it re-themes automatically.
 */
const nodes = [
  { label: 'GitHub', x: 20, y: 150, delay: '0s' },
  { label: 'Build', x: 190, y: 60, delay: '-1.2s' },
  { label: 'AWS EC2', x: 320, y: 60, delay: '-2.4s' },
  { label: 'Docker', x: 190, y: 240, delay: '-3.1s' },
  { label: 'Healthy', x: 320, y: 240, delay: '-4.3s', highlight: true },
]

const paths = [
  { id: 'p1', d: 'M100 180H150L190 90', dur: '3.2s', begin: '0s' },
  { id: 'p2', d: 'M270 90H320', dur: '1.8s', begin: '0.9s' },
  { id: 'p3', d: 'M100 180H150L190 270', dur: '3.2s', begin: '1.6s' },
  { id: 'p4', d: 'M270 270H320', dur: '1.8s', begin: '2.5s' },
]

export default function PipelineDiagram() {
  return (
    <svg viewBox="0 0 420 340" className="w-full max-w-[460px] overflow-visible" role="img" aria-label="GitHub to Build to AWS EC2, and GitHub to Docker to Healthy">
      <defs>
        <filter id="pd-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {paths.map((p) => (
        <path key={p.id} id={p.id} d={p.d} fill="none" strokeWidth="1.6" strokeLinecap="round" className="flow-line stroke-white/55" />
      ))}

      {/* Packets travelling along the lines */}
      {paths.map((p) => (
        // opacity 0 until its start time, otherwise the dot waits at the SVG's top-left corner
        <circle key={`${p.id}-dot`} r="3.4" fill="#fff" opacity="0" filter="url(#pd-glow)">
          <set attributeName="opacity" to="1" begin={p.begin} />
          <animateMotion dur={p.dur} begin={p.begin} repeatCount="indefinite" rotate="auto">
            <mpath href={`#${p.id}`} />
          </animateMotion>
        </circle>
      ))}

      {nodes.map((n) => (
        <g key={n.label} className="animate-float" style={{ animationDelay: n.delay, animationDuration: '6s' }}>
          {n.highlight && (
            <rect x={n.x - 4} y={n.y - 4} width="88" height="68" rx="18" fill="none" strokeWidth="2" className="stroke-success" opacity="0.6">
              <animate attributeName="opacity" values="0.7;0;0.7" dur="2.4s" repeatCount="indefinite" />
              <animate attributeName="stroke-width" values="2;8;2" dur="2.4s" repeatCount="indefinite" />
            </rect>
          )}
          <rect x={n.x} y={n.y} width="80" height="60" rx="14" strokeWidth="2" filter="url(#pd-glow)"
            style={{ fill: 'var(--node-fill)', stroke: 'var(--node-line)' }} />
          <circle cx={n.x + 12} cy={n.y + 12} r="3" className={n.highlight ? 'fill-success' : 'fill-accent'} />
          <text x={n.x + 40} y={n.y + 36} textAnchor="middle" fontSize="12" fontWeight="600" className={n.highlight ? 'fill-success' : 'fill-fg'}>
            {n.label}
          </text>
        </g>
      ))}
    </svg>
  )
}
