import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import AddProjectModal from '@/components/projects/AddProjectModal'
import ProjectCard from '@/components/projects/ProjectCard'
import EmptyState from '@/components/ui/EmptyState'
import FilterDropdown from '@/components/ui/FilterDropdown'
import PageHeader from '@/components/ui/PageHeader'
import SearchBar from '@/components/ui/SearchBar'
import Skeleton from '@/components/ui/Skeleton'
import { useAsync } from '@/hooks/useAsync'
import { getProjects } from '@/services/projectsService'
import type { Environment, HealthStatus } from '@/types'
import { filterProjects } from '@/utils/filterProjects'

const ENVIRONMENT_OPTIONS = ['All', 'Production', 'Development'] as const
const STATUS_OPTIONS = ['All', 'Healthy', 'Unhealthy'] as const

export default function ProjectsPage() {
  const { data: projects, loading, error, reload } = useAsync(getProjects)
  const [modalOpen, setModalOpen] = useState(false)
  const [environment, setEnvironment] = useState<Environment | 'All'>('All')
  const [health, setHealth] = useState<HealthStatus | 'All'>('All')

  // The search text lives in the URL (?q=...), so the topbar's global search can fill it in.
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const setQuery = (value: string) => setParams(value ? { q: value } : {}, { replace: true })

  const visible = useMemo(
    () => filterProjects(projects ?? [], { query, environment, health }),
    [projects, query, environment, health],
  )
  const hasFilters = query !== '' || environment !== 'All' || health !== 'All'
  const clearFilters = () => { setQuery(''); setEnvironment('All'); setHealth('All') }

  return (
    <>
      <PageHeader
        title="Projects"
        subtitle={`${projects?.length ?? 0} projects connected to GitHub`}
        actions={<button className="btn-primary" onClick={() => setModalOpen(true)}>Add New Project</button>}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <SearchBar value={query} onChange={setQuery} placeholder="Search projects" className="!w-full sm:!w-[300px]" />
        <FilterDropdown label="Environment" value={environment} options={ENVIRONMENT_OPTIONS} onChange={setEnvironment} />
        <FilterDropdown label="Status" value={health} options={STATUS_OPTIONS} onChange={setHealth} />
      </div>

      {loading && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2" aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[180px] rounded-card" />)}
        </div>
      )}

      {error && (
        <div className="card">
          <EmptyState title="Couldn't load projects" message={error} action={<button className="btn-primary" onClick={reload}>Try again</button>} />
        </div>
      )}

      {!loading && !error && visible.length === 0 && (
        <div className="card">
          {hasFilters ? (
            <EmptyState
              title="No projects match your filters"
              message="Try a different search or clear the filters."
              action={<button className="btn-ghost" onClick={clearFilters}>Clear filters</button>}
            />
          ) : (
            <EmptyState
              title="No projects yet"
              message="Connect a GitHub repository to start deploying."
              action={<button className="btn-primary" onClick={() => setModalOpen(true)}>Add New Project</button>}
            />
          )}
        </div>
      )}

      {!loading && visible.length > 0 && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visible.map((p) => <ProjectCard key={p.id} project={p} />)}
        </div>
      )}

      <AddProjectModal open={modalOpen} onClose={() => setModalOpen(false)} onCreated={reload} />
    </>
  )
}
