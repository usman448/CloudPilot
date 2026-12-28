import { useEffect, type RefObject } from 'react'

/** Calls `onOutside` when the user clicks anywhere outside `ref` (used by dropdowns). */
export function useClickOutside(ref: RefObject<HTMLElement>, onOutside: () => void, active = true): void {
  useEffect(() => {
    if (!active) return
    const handle = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) onOutside()
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [ref, onOutside, active])
}
