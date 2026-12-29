import { inject } from '@adonisjs/core'
import { DateTime } from 'luxon'

import type IMembership from '#modules/tenants/interfaces/membership_interface'
import MembershipRepository from '#modules/tenants/repositories/membership_repository'
import TenantInvitationRepository from '#modules/tenants/repositories/tenant_invitation_repository'
import MembershipPolicy from '#modules/tenants/services/membership_policy'

export type InvitationListItem = {
  id: number
  email: string
  role: IMembership.InvitableRole
  invited_by: string | null
  expires_at: string | null
  is_expired: boolean
}

@inject()
export default class ListInvitationsService {
  constructor(
    private membershipRepository: MembershipRepository,
    private invitationRepository: TenantInvitationRepository
  ) {}

  async run(tenantId: number, actorId: number): Promise<InvitationListItem[]> {
    const actor = await this.membershipRepository.findMember(tenantId, actorId)
    MembershipPolicy.authorizeManaging(actor?.role, 'member')

    const invitations = await this.invitationRepository.listForTenant(tenantId)

    return invitations.map((invitation) => ({
      id: invitation.id,
      email: invitation.email,
      role: invitation.role,
      invited_by: invitation.inviter?.full_name ?? null,
      expires_at: invitation.expires_at.toISO(),
      is_expired: invitation.expires_at <= DateTime.now(),
    }))
  }
}
