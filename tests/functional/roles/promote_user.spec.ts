import ace from '@adonisjs/core/services/ace'
import testUtils from '@adonisjs/core/services/test_utils'
import { test } from '@japa/runner'

import User from '#modules/users/models/user'

test.group('user:promote command', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())
  group.each.setup(() => {
    ace.ui.switchMode('raw')
    return () => ace.ui.switchMode('normal')
  })

  test('should give access at once, even with cached permissions', async ({ client, assert }) => {
    const user = await User.create({
      full_name: 'Future Admin',
      email: 'future-admin@example.com',
      password: 'password123',
    })
    const before = await client.get('/api/v1/admin/roles').loginAs(user)
    before.assertStatus(403)

    const command = await ace.exec('user:promote', ['Future-Admin@example.com'])
    assert.equal(command.exitCode, 0)

    const after = await client.get('/api/v1/admin/roles').loginAs(user)
    after.assertStatus(200)
  })

  test('should fail for an unknown user or role: {0}')
    .with([['nobody@example.com'], ['nobody@example.com', '--role=owner']])
    .run(async ({ assert }, argv) => {
      const command = await ace.exec('user:promote', argv)
      assert.equal(command.exitCode, 1)
    })
})
