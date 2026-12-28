import { Check, Circle } from 'lucide-react'
import { checkPassword } from '@/utils/validators'
import { cn } from '@/utils/cn'

const SEGMENT_COLOURS = ['', 'rgb(var(--danger))', 'rgb(var(--warning))', 'rgb(var(--info))', 'rgb(var(--success))']
const LABEL_CLASS = ['', 'text-danger', 'text-warning', 'text-info', 'text-success']

/** 4-segment strength bar + a checklist of the rules the server enforces. Hidden until typing starts. */
export default function PasswordStrength({ password }: { password: string }) {
  if (!password) return null
  const report = checkPassword(password)

  return (
    <div className="animate-fade-in mt-2.5" aria-live="polite">
      <div className="flex items-center gap-1.5">
        {[1, 2, 3, 4].map((n) => (
          <span
            key={n}
            className={cn('strength-seg flex-1', n <= report.score && 'on')}
            style={n <= report.score ? { background: SEGMENT_COLOURS[report.score], boxShadow: `0 0 10px ${SEGMENT_COLOURS[report.score]}` } : undefined}
          />
        ))}
        <span className={cn('ml-1 w-[62px] text-right text-[11px] font-semibold', LABEL_CLASS[report.score])}>{report.label}</span>
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        {report.rules.map((rule) => (
          <li key={rule.id} className={cn('flex items-center gap-1.5 text-[12px] transition-colors', rule.ok ? 'text-success' : 'text-muted')}>
            {rule.ok ? <Check size={12} strokeWidth={3} /> : <Circle size={10} />}
            {rule.label}
          </li>
        ))}
      </ul>
    </div>
  )
}
