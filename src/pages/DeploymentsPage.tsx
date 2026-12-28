import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import DeploymentsTable from '@/components/deployments/DeploymentsTable'
import RollbackDialog from '@/components/deployments/RollbackDialog'
import EmptyState from '@/components/ui/EmptyState'
import FilterDropdown from '@/components/ui/FilterDropdown'
import PageHeader from '@/components/ui/PageHeader'
import SearchBar from '@/components/ui/SearchBar'
import { useAsync } from '@/hooks/useAsync'
import { useRollback } from '@/hooks/useRollback'
import { getDeployments } from '@/services/deploymentsService'
import type { Deployment, DeploymentStatus } from '@/types'
import { downloadCsv } from '@/utils/exportCsv'
import { filterDeployments } from '@/utils/filterDeployments'
import { notify } from '@/utils/notify'

const STATUS_OPTIONS = ['All', 'Successful', 'Failed', 'Running', 'Queued'] as const

const hasActive = (rows: Deployment[]) => rows.some((d) => d.status === 'Running' || d.status === 'Queued')

export default function DeploymentsPage() {
  const { data, loading, error, reload } = useAsync(getDeployments, { pollWhile: hasActive, pollMs: 2000 })
  const rollback = useRollback(reload) // reload the list so the new rollback row appears

  // The search text lives in the URL (?q=...), so the topbar's global search can fill it in.
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const setQuery = (value: string) => setParams(value ? { q: value } : {}, { replace: true })
  const [status, setStatus] = useState<DeploymentStatus | 'All'>('All')
  const [project, setProject] = useState('All')

  // Project filter choices are built from the data, so new projects appear automatically.
  const projectOptions = useMemo(() => ['All', ...new Set((data ?? []).map((d) => d.projectName))], [data])
  const visible = useMemo(
    () => filterDeployments(data ?? [], { query, status, project }),
    [data, query, status, project],
  )
  const hasFilters = query !== '' || status !== 'All' || project !== 'All'
  const clearFilters = () => { setQuery(''); setStatus('All'); setProject('All') }

  // REAL feature: builds a CSV of the rows currently shown and downloads it in the browser.
  const handleExport = () => {
    if (visible.length === 0) {
      notify.info('Nothing to export', 'No deployments match the current filters.')
      return
    }
    downloadCsv(
      'cloudpilot-deployments.csv',
      ['ID', 'Project', 'Environment', 'Commit', 'Image tag', 'Status', 'Initiated by', 'Time'],
      visible.map((d) => [d.id, d.projectName, d.environment, d.commit, d.imageTag, d.status, d.initiatedBy, d.when]),
    )
    notify.success(`Exported ${visible.length} deployment${visible.length === 1 ? '' : 's'}`, 'Saved as cloudpilot-deployments.csv')
  }

  return (
    <>
      <PageHeader
        title="Deployments"
        subtitle="Full release history across all projects"
        actions={<button type="button" className="btn-ghost" onClick={handleExport} disabled={loading || !!error}>Export</button>}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <SearchBar value={query} onChange={setQuery} placeholder="Search by ID or commit" className="!w-full sm:!w-[300px]" />
        <FilterDropdown label="Status" value={status} options={STATUS_OPTIONS} onChange={setStatus} />
        <FilterDropdown label="Project" value={project} options={projectOptions} onChange={setProject} />
      </div>

      <section className="card">
        {error ? (
          <EmptyState title="Couldn't load deployments" message={error} action={<button className="btn-primary" onClick={reload}>Try again</button>} />
        ) : (
          <DeploymentsTable
            rows={visible}
            loading={loading}
            onRollback={rollback.requestRollback}
            emptyTitle={hasFilters ? 'No deployments match your filters' : 'No deployments yet'}
            emptyMessage={hasFilters ? 'Try a different search or clear the filters.' : 'Push to a tracked branch to create the first one.'}
          />
        )}
        {!loading && !error && hasFilters && visible.length === 0 && (
          <div className="pb-4 text-center"><button className="btn-ghost" onClick={clearFilters}>Clear filters</button></div>
        )}
      </section>

      <RollbackDialog target={rollback.target} busy={rollback.busy} onConfirm={rollback.confirm} onCancel={rollback.cancel} />
    </>
  )
}
