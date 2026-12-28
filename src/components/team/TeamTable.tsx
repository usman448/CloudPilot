import Avatar from '@/components/ui/Avatar'
import DataTable, { type Column } from '@/components/ui/DataTable'
import StatusBadge from '@/components/ui/StatusBadge'
import type { TeamMember } from '@/types'
import { memberStatusTone, roleTone } from '@/utils/status'

interface TeamTableProps {
  rows: TeamMember[]
  loading: boolean
  onEditRole: (member: TeamMember) => void
}

export default function TeamTable({ rows, loading, onEditRole }: TeamTableProps) {
  const columns: Column<TeamMember>[] = [
    {
      key: 'member', header: 'Member',
      render: (m) => <div className="flex items-center gap-2.5"><Avatar size={30} /><span>{m.name}</span></div>,
    },
    { key: 'email', header: 'Email', render: (m) => <span className="text-muted">{m.email}</span> },
    { key: 'role', header: 'Role', render: (m) => <StatusBadge label={m.role} tone={roleTone[m.role]} /> },
    { key: 'status', header: 'Status', render: (m) => <StatusBadge label={m.status} tone={memberStatusTone[m.status]} /> },
    {
      key: 'actions', header: '',
      render: (m) => (
        <button type="button" className="btn-ghost !px-3 !py-1 text-[12px]" onClick={() => onEditRole(m)} aria-label={`Edit role for ${m.name}`}>
          Edit role
        </button>
      ),
    },
  ]
  return <DataTable columns={columns} rows={rows} loading={loading} getRowKey={(m) => m.id} emptyTitle="No team members" emptyMessage="Add the first person to this workspace." />
}
