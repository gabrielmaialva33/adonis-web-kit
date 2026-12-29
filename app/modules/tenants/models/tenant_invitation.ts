import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, SnakeCaseNamingStrategy } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

import type IMembership from '#modules/tenants/interfaces/membership_interface'
import Tenant from '#modules/tenants/models/tenant'
import User from '#modules/users/models/user'

export default class TenantInvitation extends BaseModel {
  static table = 'tenant_invitations'
  static namingStrategy = new SnakeCaseNamingStrategy()

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare tenant_id: number

  @column()
  declare invited_by: number | null

  @column()
  declare email: string

  @column()
  declare role: IMembership.InvitableRole

  @column({ serializeAs: null })
  declare token_hash: string

  @column.dateTime()
  declare expires_at: DateTime

  @column.dateTime({ autoCreate: true })
  declare created_at: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updated_at: DateTime

  @belongsTo(() => Tenant, { foreignKey: 'tenant_id' })
  declare tenant: BelongsTo<typeof Tenant>

  @belongsTo(() => User, { foreignKey: 'invited_by' })
  declare inviter: BelongsTo<typeof User>
}
