import type { Environment, HealthStatus, Project } from '@/types'

export interface ProjectFilters {
  query: string
  environment: Environment | 'All'
  health: HealthStatus | 'All'
}

/**
 * Pure function: same input -> same output, no React inside.
 * That makes search/filter logic easy to understand (and to unit-test later).
 */
export function filterProjects(projects: Project[], { query, environment, health }: ProjectFilters): Project[] {
  const needle = query.trim().toLowerCase()
  return projects.filter((p) => {
    const matchesText =
      needle === '' ||
      p.name.toLowerCase().includes(needle) ||
      p.description.toLowerCase().includes(needle) ||
      p.repoUrl.toLowerCase().includes(needle)
    const matchesEnv = environment === 'All' || p.environment === environment
    const matchesHealth = health === 'All' || p.health === health
    return matchesText && matchesEnv && matchesHealth
  })
}
