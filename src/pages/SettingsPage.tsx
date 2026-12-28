import { useState, type FormEvent } from 'react'
import EmptyState from '@/components/ui/EmptyState'
import FormField from '@/components/ui/FormField'
import PageHeader from '@/components/ui/PageHeader'
import Skeleton from '@/components/ui/Skeleton'
import SettingsCard from '@/components/settings/SettingsCard'
import ToggleRow from '@/components/settings/ToggleRow'
import { useAsync } from '@/hooks/useAsync'
import { getSettings, saveSettings } from '@/services/settingsService'
import type { WorkspaceSettings } from '@/types'
import { notify } from '@/utils/notify'
import { validateSettings, type SettingsErrors } from '@/utils/validators'

/** Holds the editable copy of the settings. `initial` is what was last saved. */
function SettingsForm({ initial }: { initial: WorkspaceSettings }) {
  const [saved, setSaved] = useState(initial)
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState<SettingsErrors>({})
  const [saving, setSaving] = useState(false)

  const dirty = JSON.stringify(form) !== JSON.stringify(saved)
  const update = <K extends keyof WorkspaceSettings>(key: K, value: WorkspaceSettings[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined })) // clear that field's error while the user fixes it
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!dirty) {
      notify.info('Nothing to save', 'You have not changed any settings.')
      return
    }
    const found = validateSettings(form)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      notify.error('Fix the highlighted fields', 'Some settings are not valid yet.')
      return
    }
    setSaving(true)
    try {
      setSaved(await saveSettings(form))
      notify.success('Settings saved', 'Simulated: stored in this browser only. A backend will store them for the whole workspace.')
    } catch (err) {
      notify.error("Couldn't save settings", err instanceof Error ? err.message : 'Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Settings"
        subtitle={dirty ? 'Workspace configuration · unsaved changes' : 'Workspace configuration'}
        actions={<button type="submit" form="settings-form" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>}
      />

      <form id="settings-form" onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SettingsCard title="General">
          <FormField label="Workspace name" error={errors.workspaceName}>
            <input className="input" value={form.workspaceName} onChange={(e) => update('workspaceName', e.target.value)} />
          </FormField>
        </SettingsCard>
        <SettingsCard title="GitHub integration">
          <FormField label="Organization" error={errors.githubOrg}>
            <input className="input" value={form.githubOrg} onChange={(e) => update('githubOrg', e.target.value)} />
          </FormField>
        </SettingsCard>
        <SettingsCard title="AWS configuration">
          <FormField label="Region" error={errors.awsRegion}>
            <input className="input" value={form.awsRegion} onChange={(e) => update('awsRegion', e.target.value)} />
          </FormField>
        </SettingsCard>
        <SettingsCard title="Docker registry">
          <FormField label="Registry" error={errors.dockerRegistry}>
            <input className="input" value={form.dockerRegistry} onChange={(e) => update('dockerRegistry', e.target.value)} />
          </FormField>
        </SettingsCard>
        <SettingsCard title="Deployment configuration">
          <ToggleRow label="Auto-rollback on failed health check" checked={form.autoRollback} onChange={(v) => update('autoRollback', v)} />
        </SettingsCard>
        <SettingsCard title="Security">
          <ToggleRow label="Require two-factor authentication" checked={form.requireTwoFactor} onChange={(v) => update('requireTwoFactor', v)} />
        </SettingsCard>
      </form>
    </>
  )
}

export default function SettingsPage() {
  const { data, loading, error, reload } = useAsync(getSettings)

  if (error) {
    return <div className="card"><EmptyState title="Couldn't load settings" message={error} action={<button className="btn-primary" onClick={reload}>Try again</button>} /></div>
  }
  if (loading || !data) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-[110px] rounded-card" />)}
        </div>
      </div>
    )
  }
  return <SettingsForm initial={data} />
}
