import type { Deployment, DeploymentStatus } from '@/types'

export interface DeploymentFilters {
  query: string
  status: DeploymentStatus | 'All'
  /** A project NAME, or 'All' */
  project: string
}

/** Pure function: same input -> same output. Search matches ID, commit, image tag and project. */
export function filterDeployments(list: Deployment[], { query, status, project }: DeploymentFilters): Deployment[] {
  const needle = query.trim().toLowerCase()
  return list.filter((d) => {
    const matchesText =
      needle === '' ||
      d.id.toLowerCase().includes(needle) ||
      d.commit.toLowerCase().includes(needle) ||
      d.imageTag.toLowerCase().includes(needle) ||
      d.projectName.toLowerCase().includes(needle)
    return matchesText && (status === 'All' || d.status === status) && (project === 'All' || d.projectName === project)
  })
}
