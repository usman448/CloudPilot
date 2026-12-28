import { useMemo, useState } from 'react'
import LogViewer from '@/components/logs/LogViewer'
import ChipGroup from '@/components/ui/ChipGroup'
import EmptyState from '@/components/ui/EmptyState'
import PageHeader from '@/components/ui/PageHeader'
import SearchBar from '@/components/ui/SearchBar'
import Skeleton from '@/components/ui/Skeleton'
import { useAsync } from '@/hooks/useAsync'
import { getLogs } from '@/services/logsService'
import type { LogLevelFilter } from '@/types'
import { copyToClipboard } from '@/utils/clipboard'
import { filterLogs, formatLogLine } from '@/utils/logs'
import { notify } from '@/utils/notify'

const LEVEL_OPTIONS = ['All levels', 'Errors', 'Warnings'] as const

export default function LogsPage() {
  const { data, loading, error, reload } = useAsync(getLogs)
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState<LogLevelFilter>('All levels')

  const visible = useMemo(() => filterLogs(data?.entries ?? [], query, level), [data, query, level])
  const hasFilters = query !== '' || level !== 'All levels'

  // Copies exactly what is on screen (after filtering), one line per log entry.
  const handleCopy = async () => {
    if (visible.length === 0) {
      notify.info('Nothing to copy', 'No log lines match the current filters.')
      return
    }
    const ok = await copyToClipboard(visible.map(formatLogLine).join('\n'))
    if (ok) notify.success('Logs copied', `${visible.length} line${visible.length === 1 ? '' : 's'} copied to the clipboard.`)
    else notify.error("Couldn't copy logs", 'Your browser blocked clipboard access.')
  }

  return (
    <>
      <PageHeader
        title="Logs"
        subtitle={data?.source ?? 'Loading…'}
        actions={<button type="button" className="btn-ghost" onClick={handleCopy} disabled={loading || !!error}>Copy logs</button>}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <SearchBar value={query} onChange={setQuery} placeholder="Filter logs" ariaLabel="Filter logs" className="!w-full sm:!w-[300px]" />
        <ChipGroup label="Log level" value={level} options={LEVEL_OPTIONS} onChange={setLevel} />
      </div>

      {error && (
        <div className="card">
          <EmptyState title="Couldn't load logs" message={error} action={<button className="btn-primary" onClick={reload}>Try again</button>} />
        </div>
      )}

      {loading && <Skeleton className="h-[60vh] rounded-card" />}

      {!loading && !error && (
        <LogViewer
          entries={visible}
          variant="leveled"
          className="min-h-[60vh] !rounded-card"
          emptyMessage={hasFilters ? 'No log lines match your filters.' : 'No logs yet.'}
        />
      )}
    </>
  )
}
