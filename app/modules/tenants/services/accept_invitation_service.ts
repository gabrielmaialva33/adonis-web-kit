import { inject } from '@adonisjs/core'
import db from '@adonisjs/lucid/services/db'

import BadRequestException from '#exceptions/bad_request_exception'
import ForbiddenException from '#exceptions/forbidden_exception'
import type IMembership from '#modules/tenants/interfaces/membership_interface'
import type Tenant from '#modules/tenants/models/tenant'
import MembershipRepository from '#modules/tenants/repositories/membership_repository'
import TenantInvitationRepository from '#modules/tenants/repositories/tenant_invitation_repository'
import InvitationTokenService from '#modules/tenants/services/invitation_token_service'

export type AcceptInvitationResult = {
  tenant: Tenant
  role: IMembership.Role
}

@inject()
export default class AcceptInvitationService {
  constructor(
    private membershipRepository: MembershipRepository,
    private invitationRepository: TenantInvitationRepository,
    private invitationTokenService: InvitationTokenService
  ) {}

  /** The link alone is not enough: the account has to have the invited address. */
  async run(user: { id: number; email: string }, token: string): Promise<AcceptInvitationResult> {
    const tokenHash = this.invitationTokenService.hash(token)
    const found = await this.invitationRepository.findUsableByHash(tokenHash)

    return db.transaction(async (client) => {
      if (found) await this.membershipRepository.lockTenant(found.tenant_id, client)

      // Read again under the lock: it may have been used or revoked meanwhile.
      const invitation = await this.invitationRepository.findUsableByHash(tokenHash, client)
      if (!invitation) {
        throw new BadRequestException('This invitation has expired or is no longer valid')
      }
      if (invitation.email !== user.email.toLowerCase()) {
        throw new ForbiddenException('This invitation is for another email address')
      }

      const { tenant } = invitation
      const current = await this.membershipRepository.findMember(tenant.id, user.id, client)
      const membership =
        current ??
        (await this.membershipRepository.create(
          { tenant_id: tenant.id, user_id: user.id, role: invitation.role },
          { client }
        ))

      await invitation.delete()
      return { tenant, role: membership.role }
    })
  }
}
