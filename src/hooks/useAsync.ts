import { useCallback, useEffect, useState } from 'react'

interface AsyncResult<T> {
  data: T | null
  loading: boolean
  error: string | null
  reload: () => void
}

interface AsyncOptions<T> {
  /** Keep re-fetching quietly (no loading spinner) while this returns true, e.g. a deployment is still running. Must be stable. */
  pollWhile?: (data: T) => boolean
  pollMs?: number
}

/**
 * Runs an async function (a service call) and tracks loading / error / data.
 * `fn` must be a stable reference, e.g. a function imported from services/.
 */
export function useAsync<T>(fn: () => Promise<T>, options?: AsyncOptions<T>): AsyncResult<T> {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [pollTick, setPollTick] = useState(0)
  const pollWhile = options?.pollWhile
  const pollMs = options?.pollMs ?? 2000

  useEffect(() => {
    let cancelled = false // ignore the result if the component left the screen meanwhile
    setLoading(true)
    setError(null)
    fn()
      .then((result) => {
        if (!cancelled) {
          setData(result)
          setLoading(false)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Something went wrong.')
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [fn, attempt])

  // Polling: after each result, if the data is still "in progress", fetch again after a short delay.
  useEffect(() => {
    if (!pollWhile || data === null || !pollWhile(data)) return
    let cancelled = false
    const timer = setTimeout(() => {
      fn()
        .then((result) => { if (!cancelled) setData(result) })
        .catch(() => { if (!cancelled) setPollTick((n) => n + 1) }) // transient error: try again
    }, pollMs)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [data, fn, pollWhile, pollMs, pollTick])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  return { data, loading, error, reload }
}
