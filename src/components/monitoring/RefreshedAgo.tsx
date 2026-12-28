import { useEffect, useState } from 'react'
import { formatElapsed } from '@/utils/format'

/**
 * "refreshed 5s ago", counting up every second. It owns the ticking timer so only this tiny
 * piece re-renders each second, not the whole page with its charts.
 */
export default function RefreshedAgo({ since }: { since: number }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id) // stop the timer when leaving the page
  }, [])
  return <>refreshed {formatElapsed(Math.max(0, Math.floor((now - since) / 1000)))}</>
}
