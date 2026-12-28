import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import DeploymentPipeline from '@/components/deployments/DeploymentPipeline'
import RollbackDialog from '@/components/deployments/RollbackDialog'
import LogViewer from '@/components/logs/LogViewer'
import EmptyState from '@/components/ui/EmptyState'
import PageHeader from '@/components/ui/PageHeader'
import Skeleton from '@/components/ui/Skeleton'
import { DeploymentStatusBadge } from '@/components/ui/StatusBadge'
import { useAsync } from '@/hooks/useAsync'
import { useRollback } from '@/hooks/useRollback'
import { getDeploymentDetails } from '@/services/deploymentsService'
import type { DeploymentDetails } from '@/types'

const isInProgress = (d: DeploymentDetails | null) =>
  d !== null && (d.deployment.status === 'Running' || d.deployment.status === 'Queued')

export default function DeploymentDetailsPage() {
  const { id = '' } = useParams()
  const fetchDetails = useCallback(() => getDeploymentDetails(id), [id]) // stable for useAsync
  const { data, loading, error, reload } = useAsync(fetchDetails, { pollWhile: isInProgress, pollMs: 1500 })
  const rollback = useRollback()

  if (loading) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-[150px] rounded-card" />
        <Skeleton className="h-[220px] rounded-card" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="card">
        <EmptyState title="Couldn't load this deployment" message={error} action={<button className="btn-primary" onClick={reload}>Try again</button>} />
      </div>
    )
  }

  if (!data) {
    return (
      <div className="card">
        <EmptyState
          title="Deployment not found"
          message={`There is no deployment with the id "${id}".`}
          action={<Link to="/deployments" className="btn-primary">Back to deployments</Link>}
        />
      </div>
    )
  }

  const { deployment, steps, logs } = data

  return (
    <>
      <PageHeader
        title={`${deployment.id} · ${deployment.projectName}`}
        subtitle={`Commit ${deployment.commit} · ${deployment.imageTag} · by ${deployment.initiatedBy}`}
        actions={
          <>
            <DeploymentStatusBadge status={deployment.status} />
            <button type="button" className="btn-ghost" onClick={() => rollback.requestRollback(deployment)}>Rollback</button>
          </>
        }
      />

      <section className="card-glow">
        <h3 className="mb-3 text-sm font-semibold">Pipeline</h3>
        <DeploymentPipeline steps={steps} />
      </section>

      <section className="card mt-4">
        <h3 className="mb-3 text-sm font-semibold">Deployment logs</h3>
        <LogViewer entries={logs} variant="compact" />
        <p className="mt-3 text-[12px] text-muted">Logs are stored by the CloudPilot backend and update live while the pipeline runs.</p>
      </section>

      <RollbackDialog target={rollback.target} busy={rollback.busy} onConfirm={rollback.confirm} onCancel={rollback.cancel} />
    </>
  )
}