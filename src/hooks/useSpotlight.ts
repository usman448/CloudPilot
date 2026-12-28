import { useEffect } from 'react'

/**
 * Makes glass panels catch the light under the mouse.
 * ONE listener for the whole app: it finds the nearest glass panel under the pointer and writes
 * the pointer position into that panel's --mx / --my variables (CSS draws the glow from them).
 * Skipped on touch screens and for people who asked for reduced motion.
 */
export function useSpotlight(): void {
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    const onMove = (e: PointerEvent) => {
      const target = e.target
      if (!(target instanceof Element)) return
      const panel = target.closest<HTMLElement>('.card, .card-glow, .auth-card')
      if (!panel) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const r = panel.getBoundingClientRect()
        panel.style.setProperty('--mx', `${e.clientX - r.left}px`)
        panel.style.setProperty('--my', `${e.clientY - r.top}px`)
      })
    }
    document.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('pointermove', onMove)
    }
  }, [])
}
