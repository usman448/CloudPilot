import { api, apiOrNull } from '@/services/api'
import { toDeployment, type DeploymentDto } from '@/services/adapters'
import type { ActivityItem, Environment, NewProjectInput, Project, ProjectDetails } from '@/types'
import { timeAgo } from '@/utils/format'

interface ProjectDto extends Omit<Project, 'lastDeploymentAgo'> {
  lastDeploymentAt: string | null
}

const toProject = ({ lastDeploymentAt, ...p }: ProjectDto): Project => ({
  ...p,
  lastDeploymentAgo: lastDeploymentAt ? timeAgo(lastDeploymentAt) : 'Not deployed yet',
})

export async function getProjects(): Promise<Project[]> {
  return (await api<ProjectDto[]>('/projects')).map(toProject)
}

export async function getProjectDetails(id: string): Promise<ProjectDetails | null> {
  const data = await apiOrNull<{
    project: ProjectDto
    deployments: DeploymentDto[]
    activity: Array<{ id: string; text: string; createdAt: string }>
  }>(`/projects/${encodeURIComponent(id)}`)
  if (!data) return null
  return {
    project: toProject(data.project),
    deployments: data.deployments.map(toDeployment),
    activity: data.activity.map((a): ActivityItem => ({ id: a.id, text: a.text, when: timeAgo(a.createdAt) })),
  }
}

export async function createProject(input: NewProjectInput): Promise<Project> {
  return toProject(await api<ProjectDto>('/projects', { method: 'POST', body: input }))
}

export interface DeployConfigInput {
  containerPort?: number
  hostPort?: number | null
  /** Replaces ALL env vars when provided */
  envVars?: Record<string, string>
  healthEndpoint?: string
  branch?: string
}

export async function updateProject(id: string, changes: Partial<NewProjectInput> & DeployConfigInput): Promise<Project> {
  return toProject(await api<ProjectDto>(`/projects/${encodeURIComponent(id)}`, { method: 'PATCH', body: changes }))
}

export async function deleteProject(id: string): Promise<void> {
  await api<void>(`/projects/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export interface ProjectEnvironmentInfo {
  projectId: string
  projectName: string
  environments: Array<{
    name: Environment
    host: string
    health: 'Healthy' | 'Unhealthy'
    responseMs: number
    uptimePercent: number
    currentImageTag: string | null
  }>
}

export const getEnvironments = (): Promise<ProjectEnvironmentInfo[]> => api<ProjectEnvironmentInfo[]>('/environments')
