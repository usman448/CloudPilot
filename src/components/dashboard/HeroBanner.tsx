import StatusBadge from '@/components/ui/StatusBadge'
import { greetingFor } from '@/utils/greeting'

interface HeroBannerProps {
  firstName: string
  summary: string
  liveVersion: string
  onDeploy: () => void
}

/** Light theme: a plain serif greeting. Dark theme: a gradient banner. (The look lives in index.css, class "hero".) */
export default function HeroBanner({ firstName, summary, liveVersion, onDeploy }: HeroBannerProps) {
  return (
    <section className="hero">
      <div>
        <h1 className="hero-title">
          {greetingFor()}, {firstName} <span aria-hidden="true">👋</span>
        </h1>
        <p className="hero-sub">{summary}</p>
        <button type="button" onClick={onDeploy} className="btn-primary">
          Deploy now
        </button>
      </div>
      <StatusBadge label={`${liveVersion} is live`} tone="success" className="hero-badge" />
    </section>
  )
}
