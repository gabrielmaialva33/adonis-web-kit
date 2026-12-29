namespace IMembership {
  export const ROLES = ['owner', 'admin', 'member'] as const
  export type Role = (typeof ROLES)[number]

  /** For sentences: "Ana is now an admin". */
  export const ROLE_PHRASES: Record<Role, string> = {
    owner: 'an owner',
    admin: 'an admin',
    member: 'a member',
  }

  /** Ownership is handed over to someone who is already in, never by invitation. */
  export const INVITABLE_ROLES = ['admin', 'member'] as const
  export type InvitableRole = (typeof INVITABLE_ROLES)[number]
}

export default IMembership
