import type { HttpContext } from '@adonisjs/core/http'

const SESSION_KEY = 'pending_invitation'

type PendingInvitation = {
  token: string
  email: string
}

type Session = HttpContext['session']

/**
 * Remembers an opened invitation while its reader signs in or creates an
 * account, so they land back on it instead of on the dashboard.
 */
export default class PendingInvitationSession {
  static remember(session: Session, invitation: PendingInvitation) {
    session.put(SESSION_KEY, invitation)
  }

  static email(session: Session): string {
    return (session.get(SESSION_KEY) as PendingInvitation | undefined)?.email ?? ''
  }

  static forget(session: Session) {
    session.forget(SESSION_KEY)
  }

  /** Where to go right after signing in. */
  static pullPath(session: Session): string {
    const pending = session.pull(SESSION_KEY) as PendingInvitation | null | undefined
    return pending ? `/invitations/${pending.token}` : '/dashboard'
  }
}
