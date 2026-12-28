import { Link, useNavigate } from 'react-router-dom'
import DataTable, { type Column } from '@/components/ui/DataTable'
import { DeploymentStatusBadge } from '@/components/ui/StatusBadge'
import type { Deployment } from '@/types'

interface DeploymentsTableProps {
  rows: Deployment[]
  loading: boolean
  onRollback: (deployment: Deployment) => void
  emptyTitle: string
  emptyMessage: string
}

const smallButton = 'btn-ghost !px-3 !py-1 text-[12px]'

/** Full deployment history table (ID, project, commit, image, status, who, when, actions). */
export default function DeploymentsTable({ rows, loading, onRollback, emptyTitle, emptyMessage }: DeploymentsTableProps) {
  const navigate = useNavigate()

  const columns: Column<Deployment>[] = [
    { key: 'id', header: 'ID', render: (d) => <span className="font-mono text-xs">{d.id}</span> },
    { key: 'project', header: 'Project', render: (d) => d.projectName },
    { key: 'commit', header: 'Commit', render: (d) => <span className="font-mono text-xs">{d.commit}</span> },
    { key: 'image', header: 'Image tag', render: (d) => <span className="font-mono text-xs">{d.imageTag}</span> },
    { key: 'status', header: 'Status', render: (d) => <DeploymentStatusBadge status={d.status} /> },
    { key: 'by', header: 'Initiated by', render: (d) => d.initiatedBy },
    { key: 'when', header: 'Time', render: (d) => <span className="text-muted">{d.when}</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: (d) => (
        // stopPropagation: clicking a button must not also trigger the row's "open details" click
        <div className="flex gap-2" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
          <Link to={`/deployments/${d.id}`} className={smallButton}>View</Link>
          <button type="button" className={smallButton} onClick={() => onRollback(d)}>Rollback</button>
        </div>
      ),
    },
  ]

  return (
    <DataTable
      columns={columns}
      rows={rows}
      loading={loading}
      getRowKey={(d) => d.id}
      onRowClick={(d) => navigate(`/deployments/${d.id}`)}
      emptyTitle={emptyTitle}
      emptyMessage={emptyMessage}
    />
  )
}
