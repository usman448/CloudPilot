import { api } from '@/services/api'
import type { NewMemberInput, Role, TeamMember } from '@/types'

export const getTeamMembers = (): Promise<TeamMember[]> => api<TeamMember[]>('/team')

export type InvitedMember = TeamMember & { emailSent?: boolean; emailError?: string | null }

/** Creates the invitation and e-mails the member a link (via EmailJS on the server). */
export const inviteMember = (input: NewMemberInput): Promise<InvitedMember> =>
  api<InvitedMember>('/team/invitations', { method: 'POST', body: input })

export const resendInvite = (id: string): Promise<InvitedMember> =>
  api<InvitedMember>(`/team/${encodeURIComponent(id)}/resend-invite`, { method: 'POST' })

export const updateMemberRole = (id: string, role: Role): Promise<TeamMember> =>
  api<TeamMember>(`/team/${encodeURIComponent(id)}`, { method: 'PATCH', body: { role } })

export const removeMember = (id: string): Promise<void> => api<void>(`/team/${encodeURIComponent(id)}`, { method: 'DELETE' })
