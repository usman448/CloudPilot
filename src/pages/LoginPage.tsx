import { Check, Loader2, Lock, LogIn, Mail } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthField from '@/components/auth/AuthField'
import AuthShell from '@/components/auth/AuthShell'
import FormBanner from '@/components/auth/FormBanner'
import SubmitButton from '@/components/auth/SubmitButton'
import { useAuth } from '@/context/AuthContext'
import { useAuthConfig } from '@/hooks/useAuthConfig'
import { notify } from '@/utils/notify'
import { isValidEmail } from '@/utils/validators'

interface FormErrors {
  email?: string
  password?: string
}

export default function LoginPage() {
  const { isAuthenticated, initializing, login } = useAuth()
  const config = useAuthConfig()
  const navigate = useNavigate()
  const location = useLocation()
  // ProtectedRoute remembers where the user was heading; go back there after login.
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/dashboard'

  // Fields start empty. (They used to be pre-filled with demo credentials, which never matched the real accounts.)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState<FormErrors>({})
  const [formError, setFormError] = useState<{ message: string; attempt: number } | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  // Wait for the "who is signed in?" check, so a signed-in person never sees the form flash.
  if (initializing) {
    return (
      <AuthShell title="Welcome back">
        <div className="flex justify-center py-8 text-muted" aria-busy="true"><Loader2 className="animate-spin-fast" /></div>
      </AuthShell>
    )
  }
  if (isAuthenticated) return <Navigate to={redirectTo} replace />

  const validateEmail = (v: string) => (isValidEmail(v) ? undefined : 'Enter a valid email address.')
  const validatePassword = (v: string) => (v ? undefined : 'Enter your password.')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const found: FormErrors = { email: validateEmail(email), password: validatePassword(password) }
    setErrors(found)
    if (found.email) return emailRef.current?.focus()
    if (found.password) return passwordRef.current?.focus()

    setFormError(null)
    setSubmitting(true)
    try {
      await login(email.trim(), password, remember)
      notify.success('Welcome back')
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setFormError({ message: err instanceof Error ? err.message : 'Could not sign in.', attempt: (formError?.attempt ?? 0) + 1 })
      setPassword('')
      passwordRef.current?.focus()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to deploy, monitor and roll back with confidence."
      footer={
        config?.signupEnabled ? (
          <>New to CloudPilot? <Link to="/signup" className="font-semibold text-link underline-offset-2 hover:underline">Create an account</Link></>
        ) : (
          <>Access is by invitation. Ask a workspace Admin to invite you.</>
        )
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[18px]">
        {formError && <FormBanner tone="error" attempt={formError.attempt}>{formError.message}</FormBanner>}

        <AuthField
          ref={emailRef} label="Email" icon={Mail} type="email" inputMode="email" autoComplete="email"
          autoCapitalize="none" spellCheck={false} autoFocus placeholder="you@company.com"
          value={email} error={errors.email}
          onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors((x) => ({ ...x, email: undefined })) }}
          onBlur={() => email && setErrors((x) => ({ ...x, email: validateEmail(email) }))}
        />

        <AuthField
          ref={passwordRef} label="Password" icon={Lock} type="password" autoComplete="current-password"
          placeholder="Your password" value={password} error={errors.password}
          labelAside={<Link to="/forgot-password" state={{ email }} className="text-[12px] font-medium text-link underline-offset-2 hover:underline">Forgot password?</Link>}
          onChange={(e) => { setPassword(e.target.value); if (errors.password) setErrors((x) => ({ ...x, password: undefined })) }}
        />

        <label className="flex cursor-pointer items-center gap-2.5 text-muted">
          <span className="check">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            <span><Check size={12} strokeWidth={3.5} /></span>
          </span>
          Keep me signed in for 30 days
        </label>

        <SubmitButton loading={submitting} loadingLabel="Signing in…">
          <LogIn size={16} aria-hidden="true" /> Log in
        </SubmitButton>
      </form>
    </AuthShell>
  )
}
