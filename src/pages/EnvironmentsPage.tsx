import EmptyState from '@/components/ui/EmptyState'
import KeyValueCard from '@/components/ui/KeyValueCard'
import PageHeader from '@/components/ui/PageHeader'
import Skeleton from '@/components/ui/Skeleton'
import StatusBadge from '@/components/ui/StatusBadge'
import { useAsync } from '@/hooks/useAsync'
import { getEnvironments } from '@/services/projectsService'
import { healthTone } from '@/utils/status'

/** Development / Staging / Production per project, from GET /api/environments. */
export default function EnvironmentsPage() {
  const { data, loading, error, reload } = useAsync(getEnvironments)

  return (
    <>
      <PageHeader title="Environments" subtitle="Development, Staging and Production targets for every project" />

      {error && (
        <div className="card">
          <EmptyState title="Couldn't load environments" message={error} action={<button className="btn-primary" onClick={reload}>Try again</button>} />
        </div>
      )}

      {loading && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Skeleton className="h-[220px] rounded-card" /><Skeleton className="h-[220px] rounded-card" />
        </div>
      )}

      {!loading && !error && data && data.length === 0 && (
        <div className="card"><EmptyState title="No projects yet" message="Add a project to see its environments here." /></div>
      )}

      {!loading && !error && data && data.length > 0 && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {data.map((p) => (
            <KeyValueCard
              key={p.projectId}
              title={p.projectName}
              rows={p.environments.map((e) => ({
                label: e.name,
                value: (
                  <span className="flex flex-col items-end gap-1">
                    <span className="flex items-center gap-2">
                      <StatusBadge label={e.currentImageTag ? e.health : 'Not deployed'} tone={e.currentImageTag ? healthTone[e.health] : 'queued'} />
                    </span>
                    <span>{e.host}{e.currentImageTag ? ` · ${e.currentImageTag}` : ''}</span>
                  </span>
                ),
                mono: true,
              }))}
            />
          ))}
        </div>
      )}
    </>
  )
}
