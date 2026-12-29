import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, SnakeCaseNamingStrategy } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

import type IMembership from '#modules/tenants/interfaces/membership_interface'
import Tenant from '#modules/tenants/models/tenant'
import User from '#modules/users/models/user'

/** One person's place in one workspace: a row of the `user_tenants` pivot. */
export default class Membership extends BaseModel {
  static table = 'user_tenants'
  static namingStrategy = new SnakeCaseNamingStrategy()

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare user_id: number

  @column()
  declare tenant_id: number

  @column()
  declare role: IMembership.Role

  @column.dateTime({ autoCreate: true })
  declare created_at: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updated_at: DateTime

  @belongsTo(() => User, { foreignKey: 'user_id' })
  declare user: BelongsTo<typeof User>

  @belongsTo(() => Tenant, { foreignKey: 'tenant_id' })
  declare tenant: BelongsTo<typeof Tenant>
}
