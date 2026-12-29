import { BaseMail } from '@adonisjs/mail'

import IMembership from '#modules/tenants/interfaces/membership_interface'
import env from '#start/env'

export type InvitationNotificationPayload = {
  email: string
  tenantName: string
  inviterName: string
  role: IMembership.InvitableRole
  url: string
  expiresInDays: number
}

export default class InvitationNotification extends BaseMail {
  constructor(private payload: InvitationNotificationPayload) {
    super()
  }

  prepare() {
    const appName = env.get('MAIL_FROM_NAME', env.get('APP_NAME', 'Adonis Web Kit'))
    const { email, role, ...rest } = this.payload
    const view = { ...rest, role: IMembership.ROLE_PHRASES[role], appName }

    this.message.from(env.get('MAIL_FROM_ADDRESS', 'noreply@example.com'), appName)
    this.message.to(email)
    this.message.subject(`${view.inviterName} invited you to ${view.tenantName}`)
    this.message.htmlView('emails/workspace_invitation_html', view)
    this.message.textView('emails/workspace_invitation_text', view)
  }
}
