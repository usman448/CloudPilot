import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import DeploySettingsCard from '@/components/projects/DeploySettingsCard'
import DataTable, { type Column } from '@/components/ui/DataTable'
import EmptyState from '@/components/ui/EmptyState'
import KeyValueCard from '@/components/ui/KeyValueCard'
import PageHeader from '@/components/ui/PageHeader'
import Skeleton from '@/components/ui/Skeleton'
import Avatar from '@/components/ui/Avatar'
import { DeploymentStatusBadge } from '@/components/ui/StatusBadge'
import { useAuth } from '@/context/AuthContext'
import { useAsync } from '@/hooks/useAsync'
import { useBreadcrumbLabel } from '@/hooks/useBreadcrumbLabel'
import { deployProject } from '@/services/deploymentsService'
import { getProjectDetails } from '@/services/projectsService'
import type { Deployment, ProjectDetails } from '@/types'
import { healthSummary } from '@/utils/format'
import { notify } from '@/utils/notify'

const columns: Column<Deployment>[] = [
  { key: 'id', header: 'ID', render: (d) => <span className="font-mono text-xs">{d.id}</span> },
  { key: 'commit', header: 'Commit', render: (d) => <span className="font-mono text-xs">{d.commit}</span> },
  { key: 'image', header: 'Image tag', render: (d) => <span className="font-mono text-xs">{d.imageTag}</span> },
  { key: 'status', header: 'Status', render: (d) => <DeploymentStatusBadge status={d.status} /> },
  { key: 'when', header: 'When', render: (d) => d.when },
]

const hasActive = (d: ProjectDetails | null) =>
  d !== null && d.deployments.some((x) => x.status === 'Running' || x.status === 'Queued')

export default function ProjectDetailsPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  // useAsync needs a stable function; useCallback recreates it only when the id changes.
  const fetchDetails = useCallback(() => getProjectDetails(id), [id])
  const { data, loading, error, reload } = useAsync(fetchDetails, { pollWhile: hasActive, pollMs: 2500 })

  const [deploying, setDeploying] = useState(false)
  const handleDeploy = async () => {
    setDeploying(true)
    try {
      const created = await deployProject(id)
      notify.success(`Deployment ${created.id} queued`, 'Simulated pipeline started. No real AWS deployment is performed.')
      navigate(`/deployments/${created.id}`) // watch the pipeline progress live
    } catch (err) {
      notify.error("Couldn't start the deployment", err instanceof Error ? err.message : 'Something went wrong.')
      setDeploying(false)
    }
  }

  // Puts "Cloud API" (instead of "cloud-api") into the topbar breadcrumb.
  useBreadcrumbLabel(data?.project.name)

  if (loading) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Skeleton className="h-[200px] rounded-card" /><Skeleton className="h-[200px] rounded-card" />
        </div>
        <Skeleton className="h-[240px] rounded-card" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="card">
        <EmptyState title="Couldn't load this project" message={error} action={<button className="btn-primary" onClick={reload}>Try again</button>} />
      </div>
    )
  }

  if (!data) {
    return (
      <div className="card">
        <EmptyState
          title="Project not found"
          message={`There is no project with the id "${id}".`}
          action={<Link to="/projects" className="btn-primary">Back to projects</Link>}
        />
      </div>
    )
  }

  const { project, deployments, activity } = data

  return (
    <>
      <PageHeader
        title={project.name}
        subtitle={project.description}
        actions={
          <button className="btn-primary" onClick={handleDeploy} disabled={deploying}>
            {deploying ? 'Starting…' : 'Deploy now'}
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <KeyValueCard
          title="Repository & branch"
          rows={[
            { label: 'Repository', value: project.repoUrl, mono: true },
            { label: 'Branch', value: project.branch, mono: true },
            { label: 'Workflow', value: project.workflow, mono: true },
            { label: 'Auto-deploy', value: project.autoDeploy, mono: true },
          ]}
        />
        <KeyValueCard
          title="Environments & health"
          rows={[
            { label: 'Production', value: project.productionHost, mono: true },
            { label: 'Development', value: project.developmentHost, mono: true },
            { label: 'Health endpoint', value: project.healthEndpoint, mono: true },
            { label: 'Status', value: healthSummary(project), mono: true },
          ]}
        />
      </div>

      {user?.role !== 'Viewer' && <DeploySettingsCard key={project.id + (project.hostPort ?? '')} project={project} onSaved={reload} />}

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr]">
        <section className="card">
          <h3 className="mb-2.5 text-sm font-semibold">Recent deployments</h3>
          <DataTable
            columns={columns}
            rows={deployments}
            getRowKey={(d) => d.id}
            onRowClick={(d) => navigate(`/deployments/${d.id}`)}
            emptyTitle="No deployments yet"
            emptyMessage="Push to the tracked branch or press Deploy now."
          />
        </section>

        <section className="card">
          <h3 className="mb-3 text-sm font-semibold">Activity</h3>
          {activity.length === 0 && <p className="text-muted">No activity yet.</p>}
          <ul className="flex flex-col gap-3.5">
            {activity.map((item) => (
              <li key={item.id} className="flex items-center gap-3">
                <Avatar size={30} />
                <div>
                  <div className="font-medium">{item.text}</div>
                  <div className="text-[12px] text-muted">{item.when}</div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
