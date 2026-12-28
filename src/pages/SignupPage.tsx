import { Loader2, Lock, Mail, ShieldCheck, User, UserPlus } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import AuthField from '@/components/auth/AuthField'
import AuthShell from '@/components/auth/AuthShell'
import FormBanner from '@/components/auth/FormBanner'
import PasswordStrength from '@/components/auth/PasswordStrength'
import SubmitButton from '@/components/auth/SubmitButton'
import { useAuth } from '@/context/AuthContext'
import { useAuthConfig } from '@/hooks/useAuthConfig'
import { ApiError } from '@/services/api'
import { notify } from '@/utils/notify'
import { checkPassword, isValidEmail, isValidName } from '@/utils/validators'

interface FormErrors {
  name?: string
  email?: string
  password?: string
  confirm?: string
}

export default function SignupPage() {
  const { isAuthenticated, initializing, register } = useAuth()
  const config = useAuthConfig()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [formError, setFormError] = useState<{ message: string; attempt: number } | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const refs = {
    name: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    password: useRef<HTMLInputElement>(null),
    confirm: useRef<HTMLInputElement>(null),
  }

  if (initializing || config === null) {
    return (
      <AuthShell title="Create your account">
        <div className="flex justify-center py-8 text-muted" aria-busy="true"><Loader2 className="animate-spin-fast" /></div>
      </AuthShell>
    )
  }
  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  if (!config.signupEnabled) {
    return (
      <AuthShell title="Sign-up is closed" subtitle="This workspace is invitation-only." footer={<Link to="/login" className="font-semibold text-link hover:underline">Back to sign in</Link>}>
        <div className="flex items-start gap-3 rounded-[14px] border border-line-strong bg-field/50 p-4 text-muted">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
          <p>Ask a workspace Admin to invite you from <b className="text-fg">Team → Add member</b>. You will get an e-mail with a link to set your password.</p>
        </div>
      </AuthShell>
    )
  }

  const rules = {
    name: (v: string) => (isValidName(v) ? undefined : 'Enter your full name (at least 2 characters).'),
    email: (v: string) => (isValidEmail(v) ? undefined : 'Enter a valid email address.'),
    password: (v: string) => {
      const r = checkPassword(v)
      if (r.valid) return undefined
      return v.length > 72 ? 'Use at most 72 characters.' : 'Use 8+ characters with at least one letter and one number.'
    },
    confirm: (v: string) => (v === password ? undefined : 'The two passwords do not match.'),
  }
  const clear = (field: keyof FormErrors) => errors[field] && setErrors((x) => ({ ...x, [field]: undefined }))
  const check = (field: keyof FormErrors, value: string) => setErrors((x) => ({ ...x, [field]: rules[field](value) }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const found: FormErrors = { name: rules.name(name), email: rules.email(email), password: rules.password(password), confirm: rules.confirm(confirm) }
    setErrors(found)
    const firstBad = (['name', 'email', 'password', 'confirm'] as const).find((k) => found[k])
    if (firstBad) return refs[firstBad].current?.focus()

    setFormError(null)
    setSubmitting(true)
    try {
      await register({ name, email, password })
      notify.success('Account created', `Welcome to CloudPilot, ${name.trim().split(' ')[0]}.`)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not create the account.'
      if (err instanceof ApiError && err.status === 409) {
        setErrors((x) => ({ ...x, email: message }))
        refs.email.current?.focus()
      } else {
        setFormError({ message, attempt: (formError?.attempt ?? 0) + 1 })
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start deploying in under a minute."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-link underline-offset-2 hover:underline">Log in</Link></>}
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {formError && <FormBanner tone="error" attempt={formError.attempt}>{formError.message}</FormBanner>}

        <AuthField
          ref={refs.name} label="Full name" icon={User} autoComplete="name" autoFocus placeholder="Usman Khan"
          value={name} error={errors.name}
          onChange={(e) => { setName(e.target.value); clear('name') }}
          onBlur={() => name && check('name', name)}
        />
        <AuthField
          ref={refs.email} label="Work email" icon={Mail} type="email" inputMode="email" autoComplete="email"
          autoCapitalize="none" spellCheck={false} placeholder="you@company.com"
          value={email} error={errors.email}
          onChange={(e) => { setEmail(e.target.value); clear('email') }}
          onBlur={() => email && check('email', email)}
        />
        <div>
          <AuthField
            ref={refs.password} label="Password" icon={Lock} type="password" autoComplete="new-password" placeholder="Create a password"
            value={password} error={errors.password}
            onChange={(e) => { setPassword(e.target.value); clear('password') }}
          />
          <PasswordStrength password={password} />
        </div>
        <AuthField
          ref={refs.confirm} label="Confirm password" icon={Lock} type="password" autoComplete="new-password" placeholder="Type it again"
          value={confirm} error={errors.confirm}
          onChange={(e) => { setConfirm(e.target.value); clear('confirm') }}
          onBlur={() => confirm && check('confirm', confirm)}
        />

        <SubmitButton loading={submitting} loadingLabel="Creating account…">
          <UserPlus size={16} aria-hidden="true" /> Create account
        </SubmitButton>
        <p className="text-center text-[12px] text-muted">New accounts start as <b className="text-fg">Viewer</b> (read-only) until a workspace Admin changes the role. The very first account becomes Admin.</p>
      </form>
    </AuthShell>
  )
}
