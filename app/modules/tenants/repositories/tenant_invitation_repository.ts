import { DateTime } from 'luxon'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'

import TenantInvitation from '#modules/tenants/models/tenant_invitation'
import LucidRepository from '#shared/lucid/lucid_repository'

export default class TenantInvitationRepository extends LucidRepository<typeof TenantInvitation> {
  constructor() {
    super(TenantInvitation)
  }

  async listForTenant(tenantId: number): Promise<TenantInvitation[]> {
    return this.model
      .query()
      .where('tenant_id', tenantId)
      .preload('inviter')
      .orderBy('created_at', 'desc')
      .orderBy('id', 'desc')
  }

  async findInTenant(
    tenantId: number,
    by: { id: number } | { email: string },
    client?: TransactionClientContract
  ): Promise<TenantInvitation | null> {
    return this.model.query({ client }).where('tenant_id', tenantId).where(by).first()
  }

  /** An invitation that can still be accepted, into a workspace still in use. */
  async findUsableByHash(
    tokenHash: string,
    client?: TransactionClientContract
  ): Promise<TenantInvitation | null> {
    return this.model
      .query({ client })
      .where('token_hash', tokenHash)
      .where('expires_at', '>', DateTime.now().toSQL())
      .whereHas('tenant', (tenant) => tenant.where('is_active', true))
      .preload('tenant')
      .preload('inviter')
      .first()
  }
}
