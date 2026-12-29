import { createHmac, randomBytes } from 'node:crypto'

import env from '#start/env'

const INVITATION_TOKEN_BYTES = 48

/** Only the hash is stored, so a link exists once: when it is created. */
export default class InvitationTokenService {
  generate(): { token: string; tokenHash: string } {
    const token = randomBytes(INVITATION_TOKEN_BYTES).toString('base64url')
    return { token, tokenHash: this.hash(token) }
  }

  hash(token: string): string {
    return createHmac('sha256', env.get('APP_KEY')).update(token).digest('hex')
  }

  url(token: string): string {
    return `${env.get('APP_URL', 'http://localhost:3333')}/invitations/${token}`
  }
}
