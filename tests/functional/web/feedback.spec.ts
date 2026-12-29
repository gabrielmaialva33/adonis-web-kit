import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'

import File from '#modules/files/models/file'
import Tenant from '#modules/tenants/models/tenant'
import User from '#modules/users/models/user'
import ListFilesService from '#modules/files/services/list_files_service'
import ListRolesWithPermissionsService from '#modules/web/services/list_roles_with_permissions_service'
import CreateDefaultRolesService from '#modules/roles/services/create_default_roles_service'
import app from '@adonisjs/core/services/app'

const BROWSER = 'text/html,application/xhtml+xml'

test.group('Web feedback', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  function createUser(name: string) {
    return User.create({
      full_name: name,
      email: `${name}@example.com`,
      username: name,
      password: 'password123',
    })
  }

  test('shows a page to a browser without the permission', async ({ client, assert }) => {
    const user = await createUser('no-permission')

    const response = await client.get('/users').loginAs(user).header('Accept', BROWSER)

    response.assertStatus(403)
    assert.include(response.header('content-type'), 'text/html')
    assert.include(response.text(), 'errors/forbidden')
  })

  test('keeps the JSON body for clients that did not ask for a page', async ({ client }) => {
    const user = await createUser('json-client')

    const response = await client.get('/users').loginAs(user).header('Accept', 'application/json')

    response.assertStatus(403)
    response.assertBodyContains({ status: 403 })
  })

  test('sends a refused action back with the reason', async ({ client, assert }) => {
    const user = await createUser('refused-action')

    const response = await client
      .delete(`/users/${user.id}`)
      .withCsrfToken()
      .loginAs(user)
      .header('Accept', BROWSER)
      .header('Referer', '/dashboard')
      .redirects(0)

    response.assertStatus(302)
    assert.isString(response.flashMessage('error'))
  })

  test('paginates files past the first page', async ({ assert }) => {
    const owner = await createUser('many-files')
    const tenant = await Tenant.create({ name: 'Paged', slug: 'paged-files', is_active: true })
    await File.createMany(
      Array.from({ length: 5 }, (_, index) => ({
        owner_id: owner.id,
        tenant_id: tenant.id,
        client_name: `file-${index}`,
        file_name: `uploads/paged-${index}.txt`,
        file_size: 10,
        file_type: 'text/plain',
        file_category: 'file',
      }))
    )

    const service = await app.container.make(ListFilesService)
    const { meta, data } = await service.run({ tenantId: tenant.id, page: 2, perPage: 2 })

    assert.lengthOf(data, 2)
    assert.containsSubset(meta, {
      total: 5,
      perPage: 2,
      currentPage: 2,
      lastPage: 3,
      firstPage: 1,
    })
  })

  test('lists what each role inherits', async ({ assert }) => {
    const createRoles = await app.container.make(CreateDefaultRolesService)
    await createRoles.run()

    const service = await app.container.make(ListRolesWithPermissionsService)
    const roles = await service.run()

    assert.deepEqual(roles.find(({ slug }) => slug === 'editor')?.inherits, ['User'])
    assert.deepEqual(roles.find(({ slug }) => slug === 'guest')?.inherits, [])
  })
})
