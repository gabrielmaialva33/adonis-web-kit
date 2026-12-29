import ForbiddenException from '#exceptions/forbidden_exception'
import type IMembership from '#modules/tenants/interfaces/membership_interface'

/**
 * Who may do what to whom inside a workspace.
 *
 * Owners manage everyone. Admins manage plain members only, so they can
 * neither promote themselves nor remove another admin.
 */
export default class MembershipPolicy {
  static canManage(actor: IMembership.Role | undefined, target: IMembership.Role): boolean {
    return actor === 'owner' || (actor === 'admin' && target === 'member')
  }

  static authorizeManaging(actor: IMembership.Role | undefined, target: IMembership.Role): void {
    if (this.canManage(actor, target)) return

    throw new ForbiddenException(
      actor === 'admin'
        ? 'Only an owner can manage the owners and admins of this workspace'
        : 'Only the owners and admins of this workspace can manage its members'
    )
  }
}
