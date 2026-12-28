import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/utils/cn'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  description?: ReactNode
  /** Show the X button (default true). Confirmation dialogs hide it. */
  showClose?: boolean
  children: ReactNode
  /** Tailwind max-width class, e.g. 'max-w-md' */
  widthClassName?: string
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * A centred dialog over a dark backdrop. Closes with Escape, the X button, or a click on the
 * backdrop. For keyboard users it also: moves focus into the dialog when it opens, keeps Tab
 * inside it, and puts focus back on the button that opened it when it closes.
 * When `open` is false it renders nothing, which also resets any form state inside it.
 */
export default function Modal({ open, onClose, title, description, showClose = true, children, widthClassName = 'max-w-md' }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)

  // Always call the LATEST onClose without re-running the focus effect on every parent render.
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!open) return
    const dialog = dialogRef.current
    const previouslyFocused = document.activeElement as HTMLElement | null

    // Move focus inside, unless a field already grabbed it (autoFocus).
    if (dialog && !dialog.contains(document.activeElement)) {
      const first = dialog.querySelector<HTMLElement>(FOCUSABLE)
      ;(first ?? dialog).focus()
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current()
        return
      }
      if (e.key !== 'Tab' || !dialog) return
      const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (items.length === 0) {
        e.preventDefault()
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      // Wrap around at the ends so focus can never escape to the page behind.
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden' // stop the page behind from scrolling
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus?.()
    }
  }, [open])

  if (!open) return null

  // createPortal draws the modal at the end of <body>, so no parent's CSS can clip it.
  return createPortal(
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}
        className={cn('card-glow animate-pop w-full !p-5 text-fg shadow-modal outline-none', widthClassName)}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h2 className="font-sans text-[15px] font-semibold">{title}</h2>
            {description && <div className="mt-1 text-muted">{description}</div>}
          </div>
          {showClose && (
            <button type="button" onClick={onClose} aria-label="Close dialog" className="rounded-full p-1 text-muted transition hover:rotate-90 hover:bg-accent/15 hover:text-fg">
              <X size={18} />
            </button>
          )}
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}
