import type { ReactNode } from 'react'

interface FormFieldProps {
  label: string
  error?: string
  hint?: string
  children: ReactNode
}

/** Label + control + error message, so every form looks and behaves the same. */
export default function FormField({ label, error, hint, children }: FormFieldProps) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-muted">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-[12px] text-muted">{hint}</span>}
      {error && <span role="alert" className="mt-1 block text-[12px] text-danger">{error}</span>}
    </label>
  )
}
