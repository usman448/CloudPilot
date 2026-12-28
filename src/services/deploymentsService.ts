import { api, apiOrNull } from '@/services/api'
import { toDeployment, toLogEntry, toStep, type DeploymentDto, type LogDto, type StepDto } from '@/services/adapters'
import type { Deployment, DeploymentDetails, Environment } from '@/types'

export async function getDeployments(): Promise<Deployment[]> {
  return (await api<DeploymentDto[]>('/deployments')).map(toDeployment)
}

/** The server runs the (simulated) pipeline; poll this to follow steps, logs and status. */
export async function getDeploymentDetails(id: string): Promise<DeploymentDetails | null> {
  const data = await apiOrNull<{ deployment: DeploymentDto; steps: StepDto[]; logs: LogDto[] }>(`/deployments/${encodeURIComponent(id)}`)
  if (!data) return null
  return { deployment: toDeployment(data.deployment), steps: data.steps.map(toStep), logs: data.logs.map((l) => toLogEntry(l)) }
}

/** Starts a simulated deployment (creates a Queued record; the backend pipeline does the rest). */
export async function deployProject(projectId: string, environment?: Environment): Promise<Deployment> {
  return toDeployment(await api<DeploymentDto>(`/projects/${encodeURIComponent(projectId)}/deploy`, { method: 'POST', body: { environment } }))
}

/** Creates a NEW rollback deployment that restores the previous successful release. History is kept. */
export async function rollbackDeployment(id: string): Promise<Deployment> {
  return toDeployment(await api<DeploymentDto>(`/deployments/${encodeURIComponent(id)}/rollback`, { method: 'POST' }))
}
