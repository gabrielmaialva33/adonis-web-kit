import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'

import JwtAuthTokensService from '#modules/auth/services/jwt_auth_tokens_service'
import AcceptInvitationService from '#modules/tenants/services/accept_invitation_service'
import InviteMemberService from '#modules/tenants/services/invite_member_service'
import ListInvitationsService from '#modules/tenants/services/list_invitations_service'
import RevokeInvitationService from '#modules/tenants/services/revoke_invitation_service'
import {
  acceptInvitationValidator,
  inviteMemberValidator,
} from '#modules/tenants/validators/tenant_validator'

@inject()
export default class InvitationsController {
  constructor(
    private listInvitationsService: ListInvitationsService,
    private inviteMemberService: InviteMemberService,
    private revokeInvitationService: RevokeInvitationService,
    private acceptInvitationService: AcceptInvitationService,
    private jwtAuthTokensService: JwtAuthTokensService
  ) {}

  async index({ auth, response, tenant }: HttpContext) {
    const data = await this.listInvitationsService.run(tenant!.id, auth.getUserOrFail().id)
    return response.ok({ data })
  }

  async create({ auth, request, response, tenant }: HttpContext) {
    const payload = await request.validateUsing(inviteMemberValidator)
    const { invitation, url, emailQueued } = await this.inviteMemberService.run({
      tenantId: tenant!.id,
      actorId: auth.getUserOrFail().id,
      ...payload,
    })

    return response.created({
      invitation: {
        id: invitation.id,
        email: invitation.email,
        role: invitation.role,
        expires_at: invitation.expires_at.toISO(),
      },
      url,
      email_queued: emailQueued,
    })
  }

  async destroy({ auth, params, response, tenant }: HttpContext) {
    await this.revokeInvitationService.run({
      tenantId: tenant!.id,
      actorId: auth.getUserOrFail().id,
      invitationId: Number(params.id),
    })

    return response.noContent()
  }

  async accept({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const { token } = await request.validateUsing(acceptInvitationValidator)
    const { tenant, role } = await this.acceptInvitationService.run(user, token)
    const tokens = await this.jwtAuthTokensService.run({
      userId: user.id,
      authVersion: user.auth_version,
      tenantId: tenant.id,
    })

    return response.ok({
      tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug, role },
      auth: tokens,
    })
  }
}
