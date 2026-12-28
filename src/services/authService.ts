import { api } from '@/services/api'
import type { User } from '@/types'

export async function login(email: string, password: string, remember = true): Promise<User> {
  if (!email.trim() || !password) throw new Error('Enter your email and password.')
  const { user } = await api<{ user: User }>('/auth/login', { method: 'POST', body: { email: email.trim(), password, remember } })
  return user
}

/** Asks the server who the session cookie belongs to. Returns null when signed out. */
export async function getCurrentUser(): Promise<User | null> {
  try {
    const { user } = await api<{ user: User }>('/auth/me')
    return user
  } catch {
    return null
  }
}

export async function logout(): Promise<void> {
  await api<void>('/auth/logout', { method: 'POST' })
}

export async function acceptInvite(token: string, password: string): Promise<User> {
  const { user } = await api<{ user: User }>('/auth/accept-invite', { method: 'POST', body: { token, password } })
  return user
}

export const forgotPassword = (email: string): Promise<{ message: string }> =>
  api<{ message: string }>('/auth/forgot-password', { method: 'POST', body: { email: email.trim() } })

export const resetPassword = (token: string, password: string): Promise<{ message: string }> =>
  api<{ message: string }>('/auth/reset-password', { method: 'POST', body: { token, password } })

export interface RegisterInput {
  name: string
  email: string
  password: string
}

/** Self-service sign-up. The server creates the account and signs the person in (HttpOnly cookie). */
export async function register(input: RegisterInput): Promise<User> {
  const { user } = await api<{ user: User }>('/auth/register', {
    method: 'POST',
    body: { name: input.name.trim(), email: input.email.trim(), password: input.password },
  })
  return user
}

export interface AuthConfig {
  signupEnabled: boolean
}

/** Public settings for the sign-in screens. If the server can't be reached we assume the defaults. */
export async function getAuthConfig(): Promise<AuthConfig> {
  try {
    return await api<AuthConfig>('/auth/config')
  } catch {
    return { signupEnabled: true }
  }
}
