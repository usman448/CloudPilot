import { Link, useNavigate } from 'react-router-dom'
import DataTable, { type Column } from '@/components/ui/DataTable'
import { DeploymentStatusBadge } from '@/components/ui/StatusBadge'
import type { Deployment } from '@/types'

const columns: Column<Deployment>[] = [
  { key: 'id', header: 'ID', render: (d) => <span className="font-mono text-xs">{d.id}</span> },
  { key: 'project', header: 'Project', render: (d) => d.projectName },
  { key: 'commit', header: 'Commit', render: (d) => <span className="font-mono text-xs">{d.commit}</span> },
  { key: 'image', header: 'Image tag', render: (d) => <span className="font-mono text-xs">{d.imageTag}</span> },
  { key: 'status', header: 'Status', render: (d) => <DeploymentStatusBadge status={d.status} /> },
  { key: 'by', header: 'By', render: (d) => d.initiatedBy },
  { key: 'when', header: 'When', render: (d) => <span className="text-muted">{d.when}</span> },
]

export default function RecentDeployments({ deployments }: { deployments: Deployment[] }) {
  const navigate = useNavigate()
  return (
    <section className="card">
      <div className="mb-2.5 flex items-center justify-between">
        <h3 className="text-sm font-semibold">Recent deployments</h3>
        <Link to="/deployments" className="text-[12px] text-link hover:underline">View all</Link>
      </div>
      <DataTable
        columns={columns}
        rows={deployments}
        getRowKey={(d) => d.id}
        onRowClick={(d) => navigate(`/deployments/${d.id}`)}
      />
    </section>
  )
}
