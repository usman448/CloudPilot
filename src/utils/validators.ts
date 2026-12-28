import type { WorkspaceSettings } from '@/types'

/** Deliberately simple: something@something.tld, no spaces. */
export const isValidEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())

export type SettingsErrors = Partial<Record<'workspaceName' | 'githubOrg' | 'awsRegion' | 'dockerRegistry', string>>

/** Pure function: returns one message per invalid field (an empty object means "all good"). */
export function validateSettings(s: WorkspaceSettings): SettingsErrors {
  const errors: SettingsErrors = {}
  if (s.workspaceName.trim().length < 2) errors.workspaceName = 'Workspace name needs at least 2 characters.'
  if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(s.githubOrg.trim())) {
    errors.githubOrg = 'Use letters, numbers and hyphens only (like "company").'
  }
  if (!/^[a-z]{2}-[a-z]+-\d$/.test(s.awsRegion.trim())) errors.awsRegion = 'Use an AWS region code like ap-south-1.'
  if (!/^[a-z0-9.-]+(:\d+)?(\/[\w./-]+)?$/i.test(s.dockerRegistry.trim())) {
    errors.dockerRegistry = 'Use a registry address like registry.company.dev.'
  }
  return errors
}

export const isValidName = (value: string): boolean => value.trim().length >= 2

export interface PasswordRule {
  id: string
  label: string
  ok: boolean
}

export interface PasswordReport {
  rules: PasswordRule[]
  /** 0 (empty) .. 4 (strong) */
  score: 0 | 1 | 2 | 3 | 4
  label: string
  /** Meets the rules the server enforces (8-72 characters, a letter and a number). */
  valid: boolean
}

const STRENGTH_LABELS = ['', 'Too weak', 'Fair', 'Good', 'Strong'] as const

/**
 * Mirrors the backend's password policy (see backend/src/routes/auth.ts) and adds a friendly strength score.
 * Pure function: same input, same output, easy to test.
 */
export function checkPassword(password: string): PasswordReport {
  const hasLetter = /[A-Za-z]/.test(password)
  const hasNumber = /\d/.test(password)
  const rules: PasswordRule[] = [
    { id: 'length', label: 'At least 8 characters', ok: password.length >= 8 },
    { id: 'letter', label: 'A letter', ok: hasLetter },
    { id: 'number', label: 'A number', ok: hasNumber },
  ]
  const tooLong = password.length > 72
  const valid = rules.every((r) => r.ok) && !tooLong

  if (!password) return { rules, score: 0, label: '', valid: false }
  const bonus = [/[a-z]/.test(password) && /[A-Z]/.test(password), /[^A-Za-z0-9]/.test(password), password.length >= 12].filter(Boolean).length
  const score = (valid ? Math.min(4, 1 + bonus) : 1) as 1 | 2 | 3 | 4
  return { rules, score, label: tooLong ? 'Too long (max 72)' : STRENGTH_LABELS[score], valid }
}
