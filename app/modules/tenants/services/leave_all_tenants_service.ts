import { inject } from '@adonisjs/core'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'

import BadRequestException from '#exceptions/bad_request_exception'
import MembershipRepository from '#modules/tenants/repositories/membership_repository'

@inject()
export default class LeaveAllTenantsService {
  constructor(private membershipRepository: MembershipRepository) {}

  /**
   * For an account that is going away. It has to hand over the workspaces that
   * other people depend on; the ones it leaves empty are closed.
   */
  async run(userId: number, client: TransactionClientContract): Promise<void> {
    const memberships = await this.membershipRepository.listForUser(userId, client)

    for (const membership of memberships) {
      const { tenant } = membership
      await this.membershipRepository.lockTenant(tenant.id, client)

      if (!(await this.membershipRepository.hasOtherMember(tenant.id, userId, client))) {
        await tenant.merge({ is_active: false }).save()
      } else if (
        membership.role === 'owner' &&
        !(await this.membershipRepository.hasOtherOwner(tenant.id, userId, client))
      ) {
        throw new BadRequestException(
          `Make someone else an owner of ${tenant.name} before deleting your account`
        )
      }

      await membership.delete()
    }
  }
}
