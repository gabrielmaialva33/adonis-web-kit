import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'

import ListMembersService from '#modules/tenants/services/list_members_service'
import RemoveMemberService from '#modules/tenants/services/remove_member_service'
import UpdateMemberRoleService from '#modules/tenants/services/update_member_role_service'
import { updateMemberRoleValidator } from '#modules/tenants/validators/tenant_validator'

@inject()
export default class MembersController {
  constructor(
    private listMembersService: ListMembersService,
    private updateMemberRoleService: UpdateMemberRoleService,
    private removeMemberService: RemoveMemberService
  ) {}

  async index({ request, response, tenant }: HttpContext) {
    const members = await this.listMembersService.run({
      tenantId: tenant!.id,
      page: Number(request.input('page', 1)),
      perPage: Number(request.input('per_page', 20)),
    })

    return response.ok(members)
  }

  async update({ auth, params, request, response, tenant }: HttpContext) {
    const { role } = await request.validateUsing(updateMemberRoleValidator)
    const member = await this.updateMemberRoleService.run({
      tenantId: tenant!.id,
      actorId: auth.getUserOrFail().id,
      userId: Number(params.id),
      role,
    })

    return response.ok({ id: member.user_id, role: member.role })
  }

  async destroy({ auth, params, response, tenant }: HttpContext) {
    await this.removeMemberService.run({
      tenantId: tenant!.id,
      actorId: auth.getUserOrFail().id,
      userId: Number(params.id),
    })

    return response.noContent()
  }
}
