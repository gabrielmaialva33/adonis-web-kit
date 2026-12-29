import { inject } from '@adonisjs/core'
import { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import mail from '@adonisjs/mail/services/main'
import { DateTime } from 'luxon'

import BadRequestException from '#exceptions/bad_request_exception'
import type IMembership from '#modules/tenants/interfaces/membership_interface'
import Tenant from '#modules/tenants/models/tenant'
import type TenantInvitation from '#modules/tenants/models/tenant_invitation'
import MembershipRepository from '#modules/tenants/repositories/membership_repository'
import TenantInvitationRepository from '#modules/tenants/repositories/tenant_invitation_repository'
import InvitationNotification from '#modules/tenants/services/invitation_notification'
import InvitationTokenService from '#modules/tenants/services/invitation_token_service'
import MembershipPolicy from '#modules/tenants/services/membership_policy'

const INVITATION_TTL_DAYS = 7

export type InviteMemberPayload = {
  tenantId: number
  actorId: number
  email: string
  role: IMembership.InvitableRole
}

export type InviteMemberResult = {
  invitation: TenantInvitation
  /** Shown once: the token cannot be read back from the database. */
  url: string
  emailQueued: boolean
}

@inject()
export default class InviteMemberService {
  constructor(
    private membershipRepository: MembershipRepository,
    private invitationRepository: TenantInvitationRepository,
    private invitationTokenService: InvitationTokenService
  ) {}

  /** Inviting the same address again replaces its link, role and expiry. */
  async run({ tenantId, actorId, email, role }: InviteMemberPayload): Promise<InviteMemberResult> {
    const { token, tokenHash } = this.invitationTokenService.generate()

    const { invitation, inviterName, tenantName } = await db.transaction(async (client) => {
      await this.membershipRepository.lockTenant(tenantId, client)

      const actor = await this.membershipRepository.findMember(tenantId, actorId, client)
      MembershipPolicy.authorizeManaging(actor?.role, role)

      if (await this.membershipRepository.findByEmail(tenantId, email, client)) {
        throw new BadRequestException('This person is already in the workspace')
      }

      const pending = await this.invitationRepository.findInTenant(tenantId, { email }, client)
      if (pending) {
        MembershipPolicy.authorizeManaging(actor?.role, pending.role)
        await pending.delete()
      }

      const tenant = await Tenant.findOrFail(tenantId, { client })
      const created = await this.invitationRepository.create(
        {
          tenant_id: tenantId,
          invited_by: actorId,
          email,
          role,
          token_hash: tokenHash,
          expires_at: DateTime.now().plus({ days: INVITATION_TTL_DAYS }),
        },
        { client }
      )

      return {
        invitation: created,
        inviterName: actor!.user.full_name,
        tenantName: tenant.name,
      }
    })

    const url = this.invitationTokenService.url(token)
    const emailQueued = await this.notify({ email, role, url, inviterName, tenantName })

    return { invitation, url, emailQueued }
  }

  /** The link still works when the queue is down, so that is not a failure. */
  private async notify(payload: {
    email: string
    role: IMembership.InvitableRole
    url: string
    inviterName: string
    tenantName: string
  }): Promise<boolean> {
    try {
      await mail.sendLater(
        new InvitationNotification({ ...payload, expiresInDays: INVITATION_TTL_DAYS })
      )
      return true
    } catch (error) {
      HttpContext.get()?.logger.error({ error }, 'Failed to queue workspace invitation email')
      return false
    }
  }
}
