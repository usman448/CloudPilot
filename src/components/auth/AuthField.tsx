import { AlertCircle, Eye, EyeOff, type LucideIcon } from 'lucide-react'
import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  icon: LucideIcon
  error?: string
  hint?: ReactNode
  /** Small thing at the right end of the label row, e.g. a "Forgot password?" link */
  labelAside?: ReactNode
}

/**
 * Label + icon + input + error for the sign-in screens.
 * type="password" automatically gets a show/hide eye button and a Caps Lock warning.
 */
const AuthField = forwardRef<HTMLInputElement, AuthFieldProps>(function AuthField(
  { label, icon: Icon, error, hint, labelAside, type = 'text', id, className, onKeyUp, onKeyDown, onBlur, ...rest },
  ref,
) {
  const uid = useId()
  const inputId = id ?? uid
  const isPassword = type === 'password'
  const [visible, setVisible] = useState(false)
  const [capsLock, setCapsLock] = useState(false)
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label htmlFor={inputId} className="font-medium text-fg">{label}</label>
        {labelAside}
      </div>
      <div className={cn('field', isPassword && 'has-action')}>
        <Icon size={16} className="field-icon" aria-hidden="true" />
        <input
          ref={ref}
          id={inputId}
          type={isPassword && visible ? 'text' : type}
          className={cn('input !py-2.5', className)}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          onKeyUp={(e) => { if (isPassword) setCapsLock(e.getModifierState('CapsLock')); onKeyUp?.(e) }}
          onKeyDown={(e) => { if (isPassword) setCapsLock(e.getModifierState('CapsLock')); onKeyDown?.(e) }}
          onBlur={(e) => { setCapsLock(false); onBlur?.(e) }}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            className="field-action"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
            tabIndex={-1}
          >
            {visible ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {capsLock && <p className="animate-fade-in mt-1.5 text-[12px] text-warning">Caps Lock is on.</p>}
      {error ? (
        <p id={`${inputId}-error`} role="alert" className="animate-fade-in mt-1.5 flex items-start gap-1 text-[12px] text-danger">
          <AlertCircle size={13} className="mt-px shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="mt-1.5 text-[12px] text-muted">{hint}</p>
      ) : null}
    </div>
  )
})

export default AuthField
