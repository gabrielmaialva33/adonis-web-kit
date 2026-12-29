import { inject } from '@adonisjs/core'

import type IMembership from '#modules/tenants/interfaces/membership_interface'
import MembershipRepository from '#modules/tenants/repositories/membership_repository'

export type ListMembersOptions = {
  tenantId: number
  page?: number
  perPage?: number
}

export type MemberListItem = {
  /** The user id: it is what the member endpoints take. */
  id: number
  full_name: string
  email: string
  role: IMembership.Role
  joined_at: string | null
}

export type MemberListResult = {
  meta: {
    total: number
    perPage: number
    currentPage: number
    lastPage: number
    firstPage: number
  }
  data: MemberListItem[]
}

@inject()
export default class ListMembersService {
  constructor(private membershipRepository: MembershipRepository) {}

  async run({ tenantId, page = 1, perPage = 20 }: ListMembersOptions): Promise<MemberListResult> {
    const paginator = await this.membershipRepository.paginateForTenant(
      tenantId,
      Math.max(1, Math.trunc(page) || 1),
      Math.min(100, Math.max(1, Math.trunc(perPage) || 20))
    )

    return {
      meta: {
        total: paginator.total,
        perPage: paginator.perPage,
        currentPage: paginator.currentPage,
        lastPage: paginator.lastPage,
        firstPage: paginator.firstPage,
      },
      data: paginator.all().map((membership): MemberListItem => ({
        id: membership.user.id,
        full_name: membership.user.full_name,
        email: membership.user.email,
        role: membership.role,
        joined_at: membership.created_at.toISO(),
      })),
    }
  }
}
