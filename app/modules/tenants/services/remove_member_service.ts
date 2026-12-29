import { inject } from '@adonisjs/core'
import db from '@adonisjs/lucid/services/db'

import BadRequestException from '#exceptions/bad_request_exception'
import NotFoundException from '#exceptions/not_found_exception'
import type Membership from '#modules/tenants/models/membership'
import MembershipRepository from '#modules/tenants/repositories/membership_repository'
import MembershipPolicy from '#modules/tenants/services/membership_policy'

export type RemoveMemberPayload = {
  tenantId: number
  actorId: number
  /** The actor's own id means leaving, which needs no role. */
  userId: number
}

@inject()
export default class RemoveMemberService {
  constructor(private membershipRepository: MembershipRepository) {}

  async run({ tenantId, actorId, userId }: RemoveMemberPayload): Promise<Membership> {
    return db.transaction(async (client) => {
      await this.membershipRepository.lockTenant(tenantId, client)

      const member = await this.membershipRepository.findMember(tenantId, userId, client)
      if (!member) throw new NotFoundException('This person is not in the workspace')

      if (actorId !== userId) {
        const actor = await this.membershipRepository.findMember(tenantId, actorId, client)
        MembershipPolicy.authorizeManaging(actor?.role, member.role)
      }

      if (
        member.role === 'owner' &&
        !(await this.membershipRepository.hasOtherOwner(tenantId, userId, client))
      ) {
        throw new BadRequestException(
          'A workspace needs an owner. Make someone else an owner before leaving'
        )
      }

      await member.delete()
      return member
    })
  }
}
