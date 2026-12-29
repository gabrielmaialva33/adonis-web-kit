import vine from '@vinejs/vine'

import IMembership from '#modules/tenants/interfaces/membership_interface'

export const createTenantValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2).maxLength(120),
  })
)

export const inviteMemberValidator = vine.compile(
  vine.object({
    email: vine.string().trim().toLowerCase().email().maxLength(254),
    role: vine.enum(IMembership.INVITABLE_ROLES),
  })
)

export const updateMemberRoleValidator = vine.compile(
  vine.object({
    role: vine.enum(IMembership.ROLES),
  })
)

export const acceptInvitationValidator = vine.compile(
  vine.object({
    token: vine.string().trim().minLength(1).maxLength(128),
  })
)
