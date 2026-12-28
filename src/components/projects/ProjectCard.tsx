import { Link } from 'react-router-dom'
import StatusBadge, { DeploymentStatusBadge } from '@/components/ui/StatusBadge'
import StatusDot from '@/components/ui/StatusDot'
import type { Project } from '@/types'
import { healthTone } from '@/utils/status'

/** The whole card is one <Link>, so it works with mouse, keyboard and "open in new tab". */
export default function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      to={`/projects/${project.id}`}
      className="card-glow lift block"
      aria-label={`Open ${project.name}`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-semibold">{project.name}</h3>
        <span className="flex shrink-0 items-center gap-2 text-muted">
          <StatusDot tone={healthTone[project.health]} />
          {project.health}
        </span>
      </div>
      <p className="mt-1 text-muted">{project.description}</p>
      <p className="mt-3 font-mono text-xs text-muted">{project.repoUrl}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <StatusBadge label={project.branch} tone="violet" />
        <StatusBadge label={project.environment} tone="info" />
        <DeploymentStatusBadge status={project.lastDeploymentStatus} />
      </div>
      <p className="mt-3 text-muted">Last deployment · {project.lastDeploymentAgo}</p>
    </Link>
  )
}
