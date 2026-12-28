import { useState, type FormEvent } from 'react'
import FormField from '@/components/ui/FormField'
import Modal from '@/components/ui/Modal'
import Select from '@/components/ui/Select'
import { ROLE_OPTIONS } from '@/data/team'
import { updateMemberRole } from '@/services/teamService'
import type { Role, TeamMember } from '@/types'
import { notify } from '@/utils/notify'

interface EditRoleModalProps {
  /** The member being edited, or null when the modal is closed */
  member: TeamMember | null
  onClose: () => void
  onSaved: () => void
}

function EditRoleForm({ member, onClose, onSaved }: { member: TeamMember; onClose: () => void; onSaved: () => void }) {
  const [role, setRole] = useState<Role>(member.role)
  const [error, setError] = useState<string>()
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (role === member.role) {
      notify.info('No change', `${member.name} is already ${role}.`)
      onClose()
      return
    }
    setSaving(true)
    try {
      await updateMemberRole(member.id, role)
      notify.success('Role updated', `${member.name} is now ${role}.`)
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not change the role.')
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
      <FormField label="Role" error={error} hint={ROLE_OPTIONS.find((r) => r.role === role)?.description}>
        <Select value={role} onChange={(e) => { setRole(e.target.value as Role); setError(undefined) }} autoFocus>
          {ROLE_OPTIONS.map((r) => <option key={r.role}>{r.role}</option>)}
        </Select>
      </FormField>
      <div className="mt-1 flex justify-end gap-2">
        <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save role'}</button>
      </div>
    </form>
  )
}

export default function EditRoleModal({ member, onClose, onSaved }: EditRoleModalProps) {
  return (
    <Modal open={member !== null} onClose={onClose} title="Edit role" description={member ? `Change what ${member.name} can do in this workspace.` : undefined}>
      {member && <EditRoleForm member={member} onClose={onClose} onSaved={onSaved} />}
    </Modal>
  )
}
