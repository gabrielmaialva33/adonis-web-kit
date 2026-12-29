import router from '@adonisjs/core/services/router'

import IPermission from '#modules/permissions/interfaces/permission_interface'
import { middleware } from '#start/kernel'
import { invitationThrottle } from '#start/limiter'

const TenantsController = () => import('#modules/tenants/controllers/tenants_controller')
const MembersController = () => import('#modules/tenants/controllers/members_controller')
const InvitationsController = () => import('#modules/tenants/controllers/invitations_controller')

router
  .group(() => {
    router
      .post('/', [TenantsController, 'create'])
      .as('tenants.create')
      .use(
        middleware.permission({
          permissions: `${IPermission.Resources.TENANTS}.${IPermission.Actions.CREATE}`,
        })
      )
    router.get('/me', [TenantsController, 'me']).as('tenants.me')
    router.post('/switch', [TenantsController, 'switch']).as('tenants.switch')

    // The caller joins a workspace, so there is no active one to require yet.
    router
      .post('/invitations/accept', [InvitationsController, 'accept'])
      .as('tenants.invitations.accept')

    /**
     * What each person may do here depends on their role in the workspace, not
     * on the global permissions: the services check it with `MembershipPolicy`.
     */
    router
      .group(() => {
        router.get('/members', [MembersController, 'index']).as('tenants.members.index')
        router
          .patch('/members/:id', [MembersController, 'update'])
          .where('id', /^[0-9]+$/)
          .as('tenants.members.update')
        router
          .delete('/members/:id', [MembersController, 'destroy'])
          .where('id', /^[0-9]+$/)
          .as('tenants.members.destroy')

        router.get('/invitations', [InvitationsController, 'index']).as('tenants.invitations.index')
        router
          .post('/invitations', [InvitationsController, 'create'])
          .as('tenants.invitations.create')
          .use(invitationThrottle)
        router
          .delete('/invitations/:id', [InvitationsController, 'destroy'])
          .where('id', /^[0-9]+$/)
          .as('tenants.invitations.destroy')
      })
      .use(middleware.tenant({ required: true }))
  })
  .use(middleware.auth())
  .prefix('/api/v1/tenants')
