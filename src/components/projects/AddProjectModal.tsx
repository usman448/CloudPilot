import { useState, type FormEvent } from 'react'
import FormField from '@/components/ui/FormField'
import Modal from '@/components/ui/Modal'
import Select from '@/components/ui/Select'
import type { Environment, NewProjectInput, Project } from '@/types'
import { notify } from '@/utils/notify'
import { createProject } from '@/services/projectsService'

interface AddProjectModalProps {
  open: boolean
  onClose: () => void
  onCreated: (project: Project) => void
}

type FormErrors = Partial<Record<'name' | 'repoUrl', string>>

const REPO_PATTERN = /^(https?:\/\/)?github\.com\/[\w.-]+\/[\w.-]+\/?$/i

/** The form lives in its own component so its state resets every time the modal closes. */
function AddProjectForm({ onClose, onCreated }: Omit<AddProjectModalProps, 'open'>) {
  const [form, setForm] = useState<NewProjectInput>({
    name: '', description: '', repoUrl: 'github.com/company/', branch: 'main', environment: 'Development',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)

  // Generic setter: update(field, value) changes just one field of the form object.
  const update = <K extends keyof NewProjectInput>(key: K, value: NewProjectInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const found: FormErrors = {}
    if (form.name.trim().length < 2) found.name = 'Give the project a name (2+ characters).'
    if (!REPO_PATTERN.test(form.repoUrl.trim())) found.repoUrl = 'Use a GitHub address like github.com/company/my-app.'
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      const project = await createProject(form)
      notify.success('Project added', `${project.name} is now listed. Simulated: nothing was created on GitHub.`)
      onCreated(project)
      onClose()
    } catch (err) {
      setErrors({ name: err instanceof Error ? err.message : 'Could not add the project.' })
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
      <FormField label="Project name" error={errors.name}>
        <input className="input" autoFocus value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Billing Service" />
      </FormField>
      <FormField label="Description">
        <input className="input" value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="What does it do?" />
      </FormField>
      <FormField label="GitHub repository" error={errors.repoUrl}>
        <input className="input font-mono text-xs" value={form.repoUrl} onChange={(e) => update('repoUrl', e.target.value)} />
      </FormField>
      <div className="grid grid-cols-2 gap-3">
        <FormField label="Branch">
          <input className="input font-mono text-xs" value={form.branch} onChange={(e) => update('branch', e.target.value)} />
        </FormField>
        <FormField label="Environment">
          <Select value={form.environment} onChange={(e) => update('environment', e.target.value as Environment)}>
            <option>Development</option>
            <option>Production</option>
          </Select>
        </FormField>
      </div>
      <div className="mt-1 flex justify-end gap-2">
        <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? 'Adding…' : 'Add project'}</button>
      </div>
    </form>
  )
}

export default function AddProjectModal({ open, onClose, onCreated }: AddProjectModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Add new project" description="Connect a GitHub repository to CloudPilot.">
      <AddProjectForm onClose={onClose} onCreated={onCreated} />
    </Modal>
  )
}
