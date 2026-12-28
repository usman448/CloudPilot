import { useState } from 'react'
import AddMemberModal from '@/components/team/AddMemberModal'
import EditRoleModal from '@/components/team/EditRoleModal'
import TeamTable from '@/components/team/TeamTable'
import EmptyState from '@/components/ui/EmptyState'
import PageHeader from '@/components/ui/PageHeader'
import { useAsync } from '@/hooks/useAsync'
import { getTeamMembers } from '@/services/teamService'
import type { TeamMember } from '@/types'

export default function TeamPage() {
  const { data, loading, error, reload } = useAsync(getTeamMembers)
  const [addOpen, setAddOpen] = useState(false)
  const [editing, setEditing] = useState<TeamMember | null>(null)

  const count = data?.length ?? 0
  return (
    <>
      <PageHeader
        title="Team Members"
        subtitle={`${count} ${count === 1 ? 'person' : 'people'} in this workspace`}
        actions={<button type="button" className="btn-primary" onClick={() => setAddOpen(true)}>Add member</button>}
      />

      <section className="card">
        {error ? (
          <EmptyState title="Couldn't load the team" message={error} action={<button className="btn-primary" onClick={reload}>Try again</button>} />
        ) : (
          <TeamTable rows={data ?? []} loading={loading} onEditRole={setEditing} />
        )}
      </section>

      <AddMemberModal open={addOpen} onClose={() => setAddOpen(false)} onAdded={reload} />
      <EditRoleModal member={editing} onClose={() => setEditing(null)} onSaved={reload} />
    </>
  )
}
