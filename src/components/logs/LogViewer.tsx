import type { LogEntry } from '@/types'
import { cn } from '@/utils/cn'

interface LogViewerProps {
  entries: LogEntry[]
  /**
   * 'compact'  -> "[14:03:28] ERROR message"   (deployment details; only ERROR shows its label)
   * 'leveled'  -> "14:03:28 ERROR message"     (Logs page; every line shows its level)
   */
  variant?: 'compact' | 'leveled'
  emptyMessage?: string
  className?: string
}

/** Terminal-style log box. Colours come from the --log-* tokens, so it works in both themes. */
export default function LogViewer({ entries, variant = 'compact', emptyMessage = 'No log lines to show.', className }: LogViewerProps) {
  return (
    <div
      role="log"
      aria-label="Log output"
      className={cn('overflow-x-auto rounded-[14px] border border-line bg-log-bg px-3.5 py-3 font-mono text-xs leading-7 text-log-fg', className)}
    >
      {entries.length === 0 && <div className="text-muted">{emptyMessage}</div>}
      {entries.map((e) => (
        <div
          key={e.id}
          // -mx / px lets the red error bar reach the edges of the box, like the mockup
          className={cn(
            '-mx-3.5 whitespace-pre px-3.5',
            e.level === 'ERROR' && 'bg-log-error-bg text-log-error',
            e.level === 'WARN' && 'text-log-warn',
            e.level === 'INFO' && e.accent && 'text-log-info',
          )}
        >
          {variant === 'compact' ? (
            <>[{e.time}] {e.level === 'ERROR' ? 'ERROR ' : ''}{e.message}</>
          ) : (
            <>{e.time} <strong>{e.level}</strong> {e.message}</>
          )}
        </div>
      ))}
    </div>
  )
}
