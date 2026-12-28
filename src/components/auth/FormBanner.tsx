import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface FormBannerProps {
  tone: 'error' | 'success'
  children: ReactNode
  /** Changing this value replays the shake animation (use a counter that grows on every failed attempt). */
  attempt?: number
}

/** Message shown above a form's button: server errors ("wrong password") or confirmations. */
export default function FormBanner({ tone, children, attempt = 0 }: FormBannerProps) {
  const Icon = tone === 'error' ? AlertTriangle : CheckCircle2
  return (
    <div
      key={attempt}
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-2.5 rounded-[14px] border px-3.5 py-3 text-[13px]',
        tone === 'error' ? 'animate-shake border-danger/40 bg-danger-soft text-danger' : 'animate-pop border-success/40 bg-success-soft text-success',
      )}
    >
      <Icon size={16} className="mt-px shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  )
}
