import { inject } from '@adonisjs/core'

import type IMembership from '#modules/tenants/interfaces/membership_interface'
import TenantInvitationRepository from '#modules/tenants/repositories/tenant_invitation_repository'
import InvitationTokenService from '#modules/tenants/services/invitation_token_service'

export type InvitationPreview = {
  email: string
  role: IMembership.InvitableRole
  tenant_name: string
  invited_by: string | null
}

@inject()
export default class FindInvitationService {
  constructor(
    private invitationRepository: TenantInvitationRepository,
    private invitationTokenService: InvitationTokenService
  ) {}

  /** What the holder of a link may know before signing in. */
  async run(token: string): Promise<InvitationPreview | null> {
    const invitation = await this.invitationRepository.findUsableByHash(
      this.invitationTokenService.hash(token)
    )
    if (!invitation) return null

    return {
      email: invitation.email,
      role: invitation.role,
      tenant_name: invitation.tenant.name,
      invited_by: invitation.inviter?.full_name ?? null,
    }
  }
}
