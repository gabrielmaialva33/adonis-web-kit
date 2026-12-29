export type WorkspaceRole = 'owner' | 'admin' | 'member'

export interface Member {
  id: number
  full_name: string
  email: string
  role: WorkspaceRole
  joined_at: string | null
}

export interface Invitation {
  id: number
  email: string
  role: WorkspaceRole
  invited_by: string | null
  expires_at: string | null
  is_expired: boolean
}

/** The link of an invitation just made. The server cannot show it again. */
export interface NewInvitation {
  email: string
  url: string
  email_queued: boolean
}

/** For sentences: "Make an admin". */
export const ROLE_PHRASES: Record<WorkspaceRole, string> = {
  owner: 'an owner',
  admin: 'an admin',
  member: 'a member',
}

export const ROLE_SUMMARIES: Record<WorkspaceRole, string> = {
  owner: 'Manages everyone, including owners and admins',
  admin: 'Invites people and removes members',
  member: 'Uses the workspace',
}
