import { useState, type FormEvent } from 'react'
import FormField from '@/components/ui/FormField'
import { updateProject } from '@/services/projectsService'
import type { Project } from '@/types'
import { notify } from '@/utils/notify'

/** Parses "KEY=value" lines. Returns null when a line is malformed. */
function parseEnv(text: string): Record<string, string> | null {
  const result: Record<string, string> = {}
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq < 1) return null
    result[line.slice(0, eq).trim()] = line.slice(eq + 1)
  }
  return result
}

/** Where the app listens, which port to publish, health URL and runtime env vars (used by real Docker deployments). */
export default function DeploySettingsCard({ project, onSaved }: { project: Project; onSaved: () => void }) {
  const [branch, setBranch] = useState(project.branch)
  const [containerPort, setContainerPort] = useState(String(project.containerPort ?? 3000))
  const [hostPort, setHostPort] = useState(project.hostPort ? String(project.hostPort) : '')
  const [healthEndpoint, setHealthEndpoint] = useState(project.healthEndpoint)
  const [envText, setEnvText] = useState('')
  const [saving, setSaving] = useState(false)

  const save = async (e: FormEvent) => {
    e.preventDefault()
    const env = envText.trim() ? parseEnv(envText) : undefined
    if (env === null) return notify.error('Invalid environment variables', 'Use one KEY=value per line.')
    setSaving(true)
    try {
      await updateProject(project.id, {
        branch: branch.trim() || project.branch,
        containerPort: Number(containerPort) || 3000,
        hostPort: hostPort ? Number(hostPort) : null,
        healthEndpoint: healthEndpoint.trim() || '/health',
        ...(env ? { envVars: env } : {}),
      })
      setEnvText('')
      notify.success('Deploy settings saved', 'They apply from the next deployment.')
      onSaved()
    } catch (err) {
      notify.error("Couldn't save", err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="card mt-4">
      <h3 className="mb-2.5 text-sm font-semibold">Deploy settings</h3>
      <form onSubmit={save} className="flex flex-col gap-3">
        <FormField label="Git branch to deploy" hint="Must exist on GitHub, e.g. fyp-backend or dashboard-frontend">
          <input className="input font-mono text-xs" value={branch} onChange={(e) => setBranch(e.target.value)} />
        </FormField>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <FormField label="Container port (app listens on)">
            <input className="input font-mono text-xs" inputMode="numeric" value={containerPort} onChange={(e) => setContainerPort(e.target.value)} />
          </FormField>
          <FormField label="Host port (published here)">
            <input className="input font-mono text-xs" inputMode="numeric" placeholder="e.g. 8081" value={hostPort} onChange={(e) => setHostPort(e.target.value)} />
          </FormField>
          <FormField label="Health endpoint">
            <input className="input font-mono text-xs" value={healthEndpoint} onChange={(e) => setHealthEndpoint(e.target.value)} />
          </FormField>
        </div>
        <FormField label={`Environment variables${project.envKeys?.length ? ` (saved: ${project.envKeys.join(', ')})` : ''}`}>
          <textarea
            className="input min-h-[90px] font-mono text-xs"
            placeholder={'KEY=value (one per line). Leave empty to keep the saved ones; typing replaces ALL.'}
            value={envText}
            onChange={(e) => setEnvText(e.target.value)}
          />
        </FormField>
        <div className="flex justify-end">
          <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save settings'}</button>
        </div>
      </form>
    </section>
  )
}