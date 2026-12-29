import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'

import BadRequestException from '#exceptions/bad_request_exception'
import IMembership from '#modules/tenants/interfaces/membership_interface'
import MembershipRepository from '#modules/tenants/repositories/membership_repository'
import InviteMemberService from '#modules/tenants/services/invite_member_service'
import ListInvitationsService from '#modules/tenants/services/list_invitations_service'
import ListMembersService from '#modules/tenants/services/list_members_service'
import MembershipPolicy from '#modules/tenants/services/membership_policy'
import RemoveMemberService from '#modules/tenants/services/remove_member_service'
import RevokeInvitationService from '#modules/tenants/services/revoke_invitation_service'
import UpdateMemberRoleService from '#modules/tenants/services/update_member_role_service'
import {
  inviteMemberValidator,
  updateMemberRoleValidator,
} from '#modules/tenants/validators/tenant_validator'

@inject()
export default class InertiaMembersController {
  constructor(
    private membershipRepository: MembershipRepository,
    private listMembersService: ListMembersService,
    private listInvitationsService: ListInvitationsService,
    private inviteMemberService: InviteMemberService,
    private revokeInvitationService: RevokeInvitationService,
    private updateMemberRoleService: UpdateMemberRoleService,
    private removeMemberService: RemoveMemberService
  ) {}

  async index({ auth, inertia, request, session, tenant }: HttpContext) {
    const user = auth.getUserOrFail()
    const membership = await this.membershipRepository.findMember(tenant!.id, user.id)
    const canInvite = MembershipPolicy.canManage(membership?.role, 'member')

    return inertia.render('members/index', {
      members: await this.listMembersService.run({
        tenantId: tenant!.id,
        page: Number(request.input('page', 1)),
      }),
      invitations: canInvite ? await this.listInvitationsService.run(tenant!.id, user.id) : [],
      // What this person's role lets them hand out and act on.
      manageableRoles: IMembership.ROLES.filter((role) =>
        MembershipPolicy.canManage(membership?.role, role)
      ),
      newInvitation: session.flashMessages.get('new_invitation') ?? null,
    })
  }

  async invite({ auth, request, response, session, tenant }: HttpContext) {
    const payload = await request.validateUsing(inviteMemberValidator)

    try {
      const { invitation, url, emailQueued } = await this.inviteMemberService.run({
        tenantId: tenant!.id,
        actorId: auth.getUserOrFail().id,
        ...payload,
      })
      session.flash('new_invitation', {
        email: invitation.email,
        url,
        email_queued: emailQueued,
      })
    } catch (error) {
      if (!(error instanceof BadRequestException)) throw error
      session.flashInputErrors({ email: error.message })
    }

    return response.redirect().toPath('/members')
  }

  async revokeInvitation({ auth, params, response, session, tenant }: HttpContext) {
    const invitation = await this.revokeInvitationService.run({
      tenantId: tenant!.id,
      actorId: auth.getUserOrFail().id,
      invitationId: Number(params.id),
    })
    session.flash('success', `Invitation to ${invitation.email} revoked.`)

    return response.redirect().toPath('/members')
  }

  async update({ auth, params, request, response, session, tenant }: HttpContext) {
    const { role } = await request.validateUsing(updateMemberRoleValidator)
    const member = await this.updateMemberRoleService.run({
      tenantId: tenant!.id,
      actorId: auth.getUserOrFail().id,
      userId: Number(params.id),
      role,
    })
    session.flash(
      'success',
      `${member.user.full_name} is now ${IMembership.ROLE_PHRASES[member.role]}.`
    )

    return response.redirect().back()
  }

  async destroy({ auth, params, response, session, tenant }: HttpContext) {
    const user = auth.getUserOrFail()
    const member = await this.removeMemberService.run({
      tenantId: tenant!.id,
      actorId: user.id,
      userId: Number(params.id),
    })

    if (member.user_id !== user.id) {
      session.flash('success', `${member.user.full_name} was removed from the workspace.`)
      return response.redirect().back()
    }

    const next = await user
      .related('tenants')
      .query()
      .where('tenants.is_active', true)
      .orderBy('tenants.id', 'asc')
      .first()
    await auth.use('jwt').generate(user, next ? { tenantId: next.id } : {})
    session.flash('success', 'You left the workspace.')

    return response.redirect().toPath('/settings?tab=workspaces')
  }
}
