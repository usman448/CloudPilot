import { useEffect, useState } from 'react'
import { getAuthConfig, type AuthConfig } from '@/services/authService'

/** null while loading, then the server's public sign-in settings (e.g. whether "Create account" is allowed). */
export function useAuthConfig(): AuthConfig | null {
  const [config, setConfig] = useState<AuthConfig | null>(null)
  useEffect(() => {
    let cancelled = false
    void getAuthConfig().then((c) => !cancelled && setConfig(c))
    return () => {
      cancelled = true
    }
  }, [])
  return config
}
