import { useState, type FormEvent } from 'react'
import FormField from '@/components/ui/FormField'
import Modal from '@/components/ui/Modal'
import Select from '@/components/ui/Select'
import { ROLE_OPTIONS } from '@/data/team'
import { inviteMember } from '@/services/teamService'
import type { NewMemberInput, Role } from '@/types'
import { notify } from '@/utils/notify'
import { isValidEmail } from '@/utils/validators'

interface AddMemberModalProps {
  open: boolean
  onClose: () => void
  onAdded: () => void
}

type FormErrors = Partial<Record<'name' | 'email', string>>

/** The form is its own component, so its fields reset every time the modal closes. */
function AddMemberForm({ onClose, onAdded }: Omit<AddMemberModalProps, 'open'>) {
  const [form, setForm] = useState<NewMemberInput>({ name: '', email: '', role: 'Developer' })
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)

  const update = <K extends keyof NewMemberInput>(key: K, value: NewMemberInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const found: FormErrors = {}
    if (form.name.trim().length < 2) found.name = 'Enter the person\'s name.'
    if (!isValidEmail(form.email)) found.email = 'Enter a valid e-mail address.'
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      const member = await inviteMember(form)
      if (member.emailSent) notify.success('Invitation sent', `An e-mail with the sign-up link was sent to ${member.email}.`)
      else notify.warning('Member added, e-mail not sent', member.emailError ?? 'Check the e-mail settings on the server.')
      onAdded()
      onClose()
    } catch (err) {
      setErrors({ email: err instanceof Error ? err.message : 'Could not add this member.' })
      setSubmitting(false)
    }
  }

  const roleHint = ROLE_OPTIONS.find((r) => r.role === form.role)?.description

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
      <FormField label="Full name" error={errors.name}>
        <input className="input" autoFocus value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Hina Malik" />
      </FormField>
      <FormField label="E-mail" error={errors.email}>
        <input className="input" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="name@company.com" />
      </FormField>
      <FormField label="Role" hint={roleHint}>
        <Select value={form.role} onChange={(e) => update('role', e.target.value as Role)}>
          {ROLE_OPTIONS.map((r) => <option key={r.role}>{r.role}</option>)}
        </Select>
      </FormField>
      <div className="mt-1 flex justify-end gap-2">
        <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? 'Adding…' : 'Add member'}</button>
      </div>
    </form>
  )
}

export default function AddMemberModal({ open, onClose, onAdded }: AddMemberModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Add team member" description="They will appear as Invited until they accept.">
      <AddMemberForm onClose={onClose} onAdded={onAdded} />
    </Modal>
  )
}
