import { inject } from '@adonisjs/core'

import NotFoundException from '#exceptions/not_found_exception'
import type TenantInvitation from '#modules/tenants/models/tenant_invitation'
import MembershipRepository from '#modules/tenants/repositories/membership_repository'
import TenantInvitationRepository from '#modules/tenants/repositories/tenant_invitation_repository'
import MembershipPolicy from '#modules/tenants/services/membership_policy'

export type RevokeInvitationPayload = {
  tenantId: number
  actorId: number
  invitationId: number
}

@inject()
export default class RevokeInvitationService {
  constructor(
    private membershipRepository: MembershipRepository,
    private invitationRepository: TenantInvitationRepository
  ) {}

  async run({
    tenantId,
    actorId,
    invitationId,
  }: RevokeInvitationPayload): Promise<TenantInvitation> {
    const actor = await this.membershipRepository.findMember(tenantId, actorId)
    MembershipPolicy.authorizeManaging(actor?.role, 'member')

    const invitation = await this.invitationRepository.findInTenant(tenantId, { id: invitationId })
    if (!invitation) throw new NotFoundException('This invitation no longer exists')
    MembershipPolicy.authorizeManaging(actor?.role, invitation.role)

    await invitation.delete()
    return invitation
  }
}
