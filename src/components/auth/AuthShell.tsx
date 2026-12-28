import { Activity, RotateCcw, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import Logo from '@/components/layout/Logo'
import ThemeToggle from '@/components/layout/ThemeToggle'
import PipelineDiagram from '@/components/login/PipelineDiagram'
import Aurora from '@/components/ui/Aurora'

interface AuthShellProps {
  title: string
  subtitle?: ReactNode
  children: ReactNode
  /** Line under the card, e.g. "New here? Create an account" */
  footer?: ReactNode
}

const features = [
  { icon: RotateCcw, text: 'One-click rollback', delay: '0s' },
  { icon: Activity, text: 'Live health checks', delay: '-2s' },
  { icon: ShieldCheck, text: 'Role-based access', delay: '-4s' },
]

/**
 * Frame shared by Log in, Sign up, Forgot password and Set password:
 * animated aurora behind everything, a dark "stage" with the pipeline animation on large screens,
 * and a frosted-glass card with the form.
 */
export default function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="relative isolate flex min-h-full overflow-hidden bg-app">
      <Aurora />

      <aside className="relative z-10 hidden flex-1 p-4 lg:flex">
        <div className="relative flex w-full flex-col justify-between overflow-hidden rounded-[32px] border border-white/15 bg-login-panel p-12 text-white shadow-[0_40px_90px_-30px_rgba(20,10,60,0.7)]">
          <div className="aurora opacity-70" aria-hidden="true"><span className="a1" /><span className="a3" /></div>
          <div className="relative"><Logo /></div>

          <div className="relative">
            <h2 className="animate-fade-up font-heading text-[40px] font-semibold leading-[1.1] text-white">
              Ship to the cloud<br />with confidence.
            </h2>
            <p className="animate-fade-up mt-3 max-w-[430px] text-[15px] text-white/80" style={{ animationDelay: '120ms' }}>
              Deploy from GitHub, watch every environment and roll back in a click, all from one calm dashboard.
            </p>
            <div className="mt-6 flex justify-center">
              <PipelineDiagram />
            </div>
          </div>

          <ul className="relative flex flex-wrap gap-3">
            {features.map(({ icon: Icon, text, delay }) => (
              <li key={text} className="glass-chip animate-float flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium" style={{ animationDelay: delay, animationDuration: '8s' }}>
                <Icon size={15} aria-hidden="true" /> {text}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <main className="relative z-10 flex w-full items-center justify-center px-5 py-10 lg:w-[560px] lg:shrink-0 lg:px-10">
        <div className="absolute right-4 top-4"><ThemeToggle /></div>
        <div className="w-full max-w-[440px]">
          <div className="auth-card animate-fade-up">
            <div className="lg:hidden"><Logo textClassName="text-fg" /></div>
            <h1 className="mt-5 text-[28px] font-bold leading-tight lg:mt-0">{title}</h1>
            {subtitle && <p className="mt-1.5 text-[14px] text-muted">{subtitle}</p>}
            <div className="mt-6">{children}</div>
          </div>
          {footer && <p className="animate-fade-up mt-5 text-center text-muted" style={{ animationDelay: '200ms' }}>{footer}</p>}
        </div>
      </main>
    </div>
  )
}
