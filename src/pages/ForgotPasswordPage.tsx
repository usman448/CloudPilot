import { ArrowLeft, MailCheck, Mail, Send } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import AuthField from '@/components/auth/AuthField'
import AuthShell from '@/components/auth/AuthShell'
import FormBanner from '@/components/auth/FormBanner'
import SubmitButton from '@/components/auth/SubmitButton'
import { useAuth } from '@/context/AuthContext'
import { forgotPassword } from '@/services/authService'
import { isValidEmail } from '@/utils/validators'

const RESEND_SECONDS = 30

export default function ForgotPasswordPage() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState((location.state as { email?: string } | null)?.email ?? '')
  const [error, setError] = useState<string>()
  const [formError, setFormError] = useState<{ message: string; attempt: number } | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [cooldown, setCooldown] = useState(0)
  const emailRef = useRef<HTMLInputElement>(null)

  // Count down so people can't hammer "Resend".
  useEffect(() => {
    if (cooldown <= 0) return
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => window.clearTimeout(t)
  }, [cooldown])

  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  const send = async () => {
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.')
      emailRef.current?.focus()
      return
    }
    setError(undefined)
    setFormError(null)
    setSubmitting(true)
    try {
      await forgotPassword(email)
      setSentTo(email.trim())
      setCooldown(RESEND_SECONDS)
    } catch (err) {
      setFormError({ message: err instanceof Error ? err.message : 'Could not send the reset link.', attempt: (formError?.attempt ?? 0) + 1 })
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void send()
  }

  const back = (
    <Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-link underline-offset-2 hover:underline">
      <ArrowLeft size={14} aria-hidden="true" /> Back to sign in
    </Link>
  )

  if (sentTo) {
    return (
      <AuthShell title="Check your inbox" subtitle={<>If an account exists for <b className="text-fg">{sentTo}</b>, a reset link is on its way. It works for 1 hour.</>} footer={back}>
        <div className="flex flex-col items-center gap-5 py-2 text-center">
          <span className="animate-pop relative grid h-20 w-20 place-items-center rounded-full bg-accent/15 text-accent">
            <span className="absolute inset-0 rounded-full border border-accent/40" style={{ animation: 'pulse-ring 2.2s ease-out infinite' }} aria-hidden="true" />
            <MailCheck size={34} aria-hidden="true" />
          </span>
          <p className="text-muted">Nothing there? Check your spam folder, or try again in a moment.</p>
          {formError && <FormBanner tone="error" attempt={formError.attempt}>{formError.message}</FormBanner>}
          <button type="button" className="btn-ghost" disabled={cooldown > 0 || submitting} onClick={() => void send()}>
            {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend e-mail'}
          </button>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="Forgot your password?" subtitle="Enter your e-mail and we will send you a link to choose a new one." footer={back}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[18px]">
        {formError && <FormBanner tone="error" attempt={formError.attempt}>{formError.message}</FormBanner>}
        <AuthField
          ref={emailRef} label="Email" icon={Mail} type="email" inputMode="email" autoComplete="email" autoCapitalize="none"
          spellCheck={false} autoFocus placeholder="you@company.com" value={email} error={error}
          onChange={(e) => { setEmail(e.target.value); setError(undefined) }}
        />
        <SubmitButton loading={submitting} loadingLabel="Sending…">
          <Send size={16} aria-hidden="true" /> Send reset link
        </SubmitButton>
      </form>
    </AuthShell>
  )
}
