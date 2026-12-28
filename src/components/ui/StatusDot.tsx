import type { BadgeTone } from '@/types'
import { cn } from '@/utils/cn'
import { toneText } from '@/utils/status'

/** Small glowing dot. Uses `currentColor`, so the tone's text colour paints it. */
export default function StatusDot({ tone }: { tone: BadgeTone }) {
  return (
    <span
      aria-hidden="true"
      className={cn('inline-block h-2 w-2 shrink-0 rounded-full bg-current shadow-[0_0_8px_currentColor]', toneText[tone])}
    />
  )
}
