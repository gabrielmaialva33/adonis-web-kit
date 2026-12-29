import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'

import AcceptInvitationService from '#modules/tenants/services/accept_invitation_service'
import FindInvitationService from '#modules/tenants/services/find_invitation_service'
import PendingInvitationSession from '#modules/web/services/pending_invitation_session'

@inject()
export default class InertiaInvitationsController {
  constructor(
    private findInvitationService: FindInvitationService,
    private acceptInvitationService: AcceptInvitationService
  ) {}

  async show({ inertia, params, session }: HttpContext) {
    const token = String(params.token)
    const invitation = await this.findInvitationService.run(token)

    if (invitation) {
      PendingInvitationSession.remember(session, { token, email: invitation.email })
    }

    return inertia.render('invitations/show', { token, invitation })
  }

  async accept({ auth, params, response, session }: HttpContext) {
    const user = auth.getUserOrFail()
    const { tenant } = await this.acceptInvitationService.run(user, String(params.token))

    await auth.use('jwt').generate(user, { tenantId: tenant.id })
    PendingInvitationSession.forget(session)
    session.flash('success', `You joined ${tenant.name}.`)

    return response.redirect().toPath('/dashboard')
  }
}
