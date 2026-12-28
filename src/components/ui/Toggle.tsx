import { cn } from '@/utils/cn'

interface ToggleProps {
  checked: boolean
  onChange: (checked: boolean) => void
  /** Accessible name, read by screen readers */
  label: string
}

/** On/off switch. A <button role="switch"> so it works with keyboard (Space/Enter) and screen readers. */
export default function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn('relative h-6 w-11 shrink-0 rounded-full transition-colors', checked ? 'bg-accent shadow-[0_0_16px_rgb(var(--accent)/0.55)]' : 'bg-line-strong hover:bg-accent/40')}
    >
      <span
        className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-all duration-300 ease-[cubic-bezier(0.2,0.9,0.3,1.3)]', checked ? 'left-[22px]' : 'left-0.5')}
      />
    </button>
  )
}
