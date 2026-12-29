import { args, BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

import NotFoundException from '#exceptions/not_found_exception'
import IRole from '#modules/roles/interfaces/role_interface'
import PromoteUserService from '#modules/roles/services/promote_user_service'

export default class PromoteUser extends BaseCommand {
  static commandName = 'user:promote'
  static description = 'Give a role to an existing user, admin by default'

  static options: CommandOptions = {
    startApp: true,
  }

  @args.string({ description: 'Email of the user' })
  declare email: string

  @flags.string({ description: 'Role slug: root, admin, editor, user or guest', default: 'admin' })
  declare role: string

  async run() {
    const slug = Object.values(IRole.Slugs).find((value) => value === this.role)
    if (!slug) {
      this.logger.error(`Unknown role "${this.role}". Use ${Object.values(IRole.Slugs).join(', ')}`)
      this.exitCode = 1
      return
    }

    try {
      const service = await this.app.container.make(PromoteUserService)
      const { user, role } = await service.run(this.email, slug)
      this.logger.success(`${user.email} now has the ${role.name} role`)
    } catch (error) {
      if (!(error instanceof NotFoundException)) throw error
      this.logger.error(error.message)
      this.exitCode = 1
    }
  }
}
