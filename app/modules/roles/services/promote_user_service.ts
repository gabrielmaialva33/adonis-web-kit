import { inject } from '@adonisjs/core'

import NotFoundException from '#exceptions/not_found_exception'
import PermissionCacheService from '#modules/permissions/services/permission_cache_service'
import type IRole from '#modules/roles/interfaces/role_interface'
import RolesRepository from '#modules/roles/repositories/roles_repository'
import UsersRepository from '#modules/users/repositories/users_repository'

/**
 * Grants a role without an acting user. Only for the command line, where shell
 * access is the authorization; HTTP callers go through SyncRolesService.
 */
@inject()
export default class PromoteUserService {
  constructor(
    private usersRepository: UsersRepository,
    private rolesRepository: RolesRepository,
    private permissionCacheService: PermissionCacheService
  ) {}

  async run(email: string, slug: IRole.Slugs) {
    const user = await this.usersRepository.findBy('email', email.trim().toLowerCase())
    if (!user || user.is_deleted) throw new NotFoundException(`No active user with email ${email}`)

    const role = await this.rolesRepository.findBySlug(slug)
    if (!role) throw new NotFoundException(`Role ${slug} not found. Run the migrations first`)

    await this.usersRepository.attachRoles(user, [role.id])
    await this.permissionCacheService.invalidateUserCache(user.id)

    return { user, role }
  }
}
