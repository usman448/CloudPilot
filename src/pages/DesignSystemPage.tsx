import PageHeader from '@/components/ui/PageHeader'
import { toneClasses, type BadgeTone } from '@/utils/status'

const tones: BadgeTone[] = ['success', 'danger', 'warning', 'info', 'queued', 'violet']

/** Developer-only style guide at /design-system. Not in the sidebar. */
export default function DesignSystemPage() {
  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <PageHeader title="Design system" subtitle="Every token in the current theme" />
      <div className="rounded-card bg-hero p-6 text-white">
        <div className="font-heading text-2xl font-semibold">Good evening, Usman</div>
        <p className="my-2 opacity-90">Hero banner uses --hero-bg</p>
        <button className="btn bg-white text-[#1B1B2F]">Deploy now</button>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="card">
          <div className="mb-2 font-semibold">Standard card</div>
          <p className="text-muted">Muted text on a surface.</p>
          <div className="meter mt-3"><span style={{ width: '62%' }} /></div>
        </div>
        <div className="card-glow">
          <div className="mb-2 font-semibold">Glow card</div>
          <p className="text-muted">Dark: glowing border. Light: blush fill.</p>
        </div>
      </div>
      <div className="card flex flex-wrap items-center gap-3">
        <button className="btn-primary">Primary</button>
        <button className="btn-ghost">Ghost</button>
        <button className="btn-danger">Confirm rollback</button>
        <input className="input max-w-[220px]" placeholder="Search projects" />
        {tones.map((t) => <span key={t} className={`badge ${toneClasses[t]}`}>{t}</span>)}
      </div>
      <div className="rounded-card border border-line bg-log-bg p-4 font-mono text-xs leading-7 text-log-fg">
        <div className="text-log-info">14:03:02 INFO GET /api/health → 503</div>
        <div className="text-log-warn">14:03:17 WARN Retry 2/3 · no healthy response</div>
        <div className="bg-log-error-bg text-log-error">14:03:28 ERROR Health check failed after 30s</div>
      </div>
    </div>
  )
}
