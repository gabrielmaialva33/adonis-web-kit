import type { TransactionClientContract } from '@adonisjs/lucid/types/database'

import Membership from '#modules/tenants/models/membership'
import Tenant from '#modules/tenants/models/tenant'
import LucidRepository from '#shared/lucid/lucid_repository'

export default class MembershipRepository extends LucidRepository<typeof Membership> {
  constructor() {
    super(Membership)
  }

  /**
   * Membership changes of one workspace run one at a time: without this, two
   * owners stepping down together would each still see the other one.
   */
  async lockTenant(tenantId: number, client: TransactionClientContract): Promise<void> {
    await Tenant.query({ client }).where('id', tenantId).forUpdate().firstOrFail()
  }

  async findMember(
    tenantId: number,
    userId: number,
    client?: TransactionClientContract
  ): Promise<Membership | null> {
    return this.active(tenantId, client).where('user_id', userId).preload('user').first()
  }

  async findByEmail(
    tenantId: number,
    email: string,
    client?: TransactionClientContract
  ): Promise<Membership | null> {
    return this.active(tenantId, client)
      .whereHas('user', (user) => user.where('email', email))
      .first()
  }

  async hasOtherOwner(
    tenantId: number,
    userId: number,
    client: TransactionClientContract
  ): Promise<boolean> {
    const other = await this.active(tenantId, client)
      .where('role', 'owner')
      .whereNot('user_id', userId)
      .first()
    return other !== null
  }

  async hasOtherMember(
    tenantId: number,
    userId: number,
    client: TransactionClientContract
  ): Promise<boolean> {
    const other = await this.active(tenantId, client).whereNot('user_id', userId).first()
    return other !== null
  }

  async listForUser(userId: number, client: TransactionClientContract): Promise<Membership[]> {
    return this.model
      .query({ client })
      .where('user_id', userId)
      .preload('tenant')
      .orderBy('tenant_id', 'asc')
  }

  async paginateForTenant(tenantId: number, page: number, perPage: number) {
    return this.active(tenantId)
      .preload('user')
      .orderByRaw(`case role when 'owner' then 0 when 'admin' then 1 else 2 end`)
      .orderBy('id', 'asc')
      .paginate(page, perPage)
  }

  /** Deactivated accounts keep their row, but they are not members anymore. */
  private active(tenantId: number, client?: TransactionClientContract) {
    return this.model
      .query({ client })
      .where('tenant_id', tenantId)
      .whereHas('user', (user) => user.where('is_deleted', false))
  }
}
