import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useClickOutside } from '@/hooks/useClickOutside'
import { cn } from '@/utils/cn'

interface DropdownProps {
  /** Renders the button that opens the panel */
  trigger: (api: { open: boolean; toggle: () => void }) => ReactNode
  /** Renders the panel's content; call close() to dismiss it */
  children: (api: { close: () => void }) => ReactNode
  align?: 'left' | 'right'
  panelClassName?: string
  /** 'menu' for lists of actions, 'dialog' for richer panels (e.g. notifications) */
  panelRole?: 'menu' | 'dialog'
  panelLabel?: string
}

/**
 * Generic popover. Handles: open/close state, click-outside, Escape key.
 * Used by the notification panel, profile menu and filter dropdowns.
 */
export default function Dropdown({ trigger, children, align = 'right', panelClassName, panelRole = 'menu', panelLabel }: DropdownProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(false), [])
  const toggle = useCallback(() => setOpen((o) => !o), [])

  useClickOutside(ref, close, open)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, close])

  return (
    <div ref={ref} className="relative">
      {trigger({ open, toggle })}
      {open && (
        <div
          role={panelRole}
          data-dropdown-panel=""
          aria-label={panelLabel}
          className={cn(
            'glass-panel animate-slide-down absolute top-full z-50 mt-2 overflow-hidden rounded-card',
            align === 'right' ? 'right-0' : 'left-0',
            panelClassName,
          )}
        >
          {children({ close })}
        </div>
      )}
    </div>
  )
}
