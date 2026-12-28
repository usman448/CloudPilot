import { KeyRound, Link2Off, Lock, ShieldCheck } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AuthField from '@/components/auth/AuthField'
import AuthShell from '@/components/auth/AuthShell'
import FormBanner from '@/components/auth/FormBanner'
import PasswordStrength from '@/components/auth/PasswordStrength'
import SubmitButton from '@/components/auth/SubmitButton'
import { useAuth } from '@/context/AuthContext'
import { resetPassword } from '@/services/authService'
import { notify } from '@/utils/notify'
import { checkPassword } from '@/utils/validators'

/**
 * One page for two e-mail links:
 *   /accept-invite?token=...   invited member chooses a password and is signed in
 *   /reset-password?token=...  existing member chooses a new password, then signs in
 */
export default function SetPasswordPage({ mode }: { mode: 'invite' | 'reset' }) {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const navigate = useNavigate()
  const { acceptInvite } = useAuth()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({})
  const [formError, setFormError] = useState<{ message: string; attempt: number } | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const passwordRef = useRef<HTMLInputElement>(null)
  const confirmRef = useRef<HTMLInputElement>(null)

  const isInvite = mode === 'invite'
  const title = isInvite ? 'Accept your invitation' : 'Choose a new password'
  const subtitle = isInvite ? 'Set a password to finish creating your account.' : 'Enter a new password for your account.'
  const back = <Link to="/login" className="font-semibold text-link underline-offset-2 hover:underline">Back to sign in</Link>

  if (!token) {
    return (
      <AuthShell title="This link is incomplete" footer={back}>
        <div className="flex flex-col items-center gap-4 py-2 text-center">
          <span className="animate-pop grid h-20 w-20 place-items-center rounded-full bg-danger-soft text-danger"><Link2Off size={32} aria-hidden="true" /></span>
          <p role="alert" className="text-muted">Open the link from your e-mail again. If it keeps failing, ask for a new {isInvite ? 'invitation' : 'reset link'}.</p>
          {!isInvite && <Link to="/forgot-password" className="btn-ghost">Send a new reset link</Link>}
        </div>
      </AuthShell>
    )
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const found = {
      password: checkPassword(password).valid ? undefined : password.length > 72 ? 'Use at most 72 characters.' : 'Use 8+ characters with at least one letter and one number.',
      confirm: password === confirm ? undefined : 'The two passwords do not match.',
    }
    setErrors(found)
    if (found.password) return passwordRef.current?.focus()
    if (found.confirm) return confirmRef.current?.focus()

    setFormError(null)
    setSubmitting(true)
    try {
      if (isInvite) {
        await acceptInvite(token, password)
        notify.success('Welcome to CloudPilot', 'Your account is ready.')
        navigate('/dashboard', { replace: true })
      } else {
        await resetPassword(token, password)
        notify.success('Password updated', 'Sign in with your new password.')
        navigate('/login', { replace: true })
      }
    } catch (err) {
      setFormError({ message: err instanceof Error ? err.message : 'Something went wrong.', attempt: (formError?.attempt ?? 0) + 1 })
      setSubmitting(false)
    }
  }

  return (
    <AuthShell title={title} subtitle={subtitle} footer={back}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {formError && <FormBanner tone="error" attempt={formError.attempt}>{formError.message}</FormBanner>}
        <div>
          <AuthField
            ref={passwordRef} label="New password" icon={KeyRound} type="password" autoComplete="new-password" autoFocus
            placeholder="Create a password" value={password} error={errors.password}
            onChange={(e) => { setPassword(e.target.value); setErrors((x) => ({ ...x, password: undefined })) }}
          />
          <PasswordStrength password={password} />
        </div>
        <AuthField
          ref={confirmRef} label="Confirm password" icon={Lock} type="password" autoComplete="new-password" placeholder="Type it again"
          value={confirm} error={errors.confirm}
          onChange={(e) => { setConfirm(e.target.value); setErrors((x) => ({ ...x, confirm: undefined })) }}
        />
        <SubmitButton loading={submitting} loadingLabel="Saving…">
          <ShieldCheck size={16} aria-hidden="true" /> {isInvite ? 'Create account' : 'Update password'}
        </SubmitButton>
      </form>
    </AuthShell>
  )
}
