import { inject } from '@adonisjs/core'
import db from '@adonisjs/lucid/services/db'

import BadRequestException from '#exceptions/bad_request_exception'
import NotFoundException from '#exceptions/not_found_exception'
import type IMembership from '#modules/tenants/interfaces/membership_interface'
import type Membership from '#modules/tenants/models/membership'
import MembershipRepository from '#modules/tenants/repositories/membership_repository'
import MembershipPolicy from '#modules/tenants/services/membership_policy'

export type UpdateMemberRolePayload = {
  tenantId: number
  actorId: number
  userId: number
  role: IMembership.Role
}

@inject()
export default class UpdateMemberRoleService {
  constructor(private membershipRepository: MembershipRepository) {}

  async run({ tenantId, actorId, userId, role }: UpdateMemberRolePayload): Promise<Membership> {
    return db.transaction(async (client) => {
      await this.membershipRepository.lockTenant(tenantId, client)

      const actor = await this.membershipRepository.findMember(tenantId, actorId, client)
      const member = await this.membershipRepository.findMember(tenantId, userId, client)
      if (!member) throw new NotFoundException('This person is not in the workspace')

      // Both ends count: an admin can neither touch an admin nor create one.
      MembershipPolicy.authorizeManaging(actor?.role, member.role)
      MembershipPolicy.authorizeManaging(actor?.role, role)

      if (
        member.role === 'owner' &&
        role !== 'owner' &&
        !(await this.membershipRepository.hasOtherOwner(tenantId, userId, client))
      ) {
        throw new BadRequestException(
          'A workspace needs an owner. Make someone else an owner before changing this role'
        )
      }

      return member.merge({ role }).save()
    })
  }
}
