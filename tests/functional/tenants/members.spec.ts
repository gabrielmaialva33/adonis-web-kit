import app from '@adonisjs/core/services/app'
import testUtils from '@adonisjs/core/services/test_utils'
import { test } from '@japa/runner'

import type IMembership from '#modules/tenants/interfaces/membership_interface'
import Membership from '#modules/tenants/models/membership'
import Tenant from '#modules/tenants/models/tenant'
import JwtAuthTokensService from '#modules/auth/services/jwt_auth_tokens_service'
import User from '#modules/users/models/user'
import { JWT_COOKIE_NAME } from '#shared/jwt/constants'

const BROWSER = 'text/html,application/xhtml+xml'

function createUser(name: string) {
  return User.create({
    full_name: name,
    email: `${name}@example.com`,
    username: name,
    password: 'password123',
  })
}

function createTenant(name: string) {
  return Tenant.create({ name, slug: name, is_active: true })
}

function join(user: User, tenant: Tenant, role: IMembership.Role) {
  return Membership.create({ user_id: user.id, tenant_id: tenant.id, role })
}

async function roleOf(user: User, tenant: Tenant) {
  const membership = await Membership.query()
    .where({ user_id: user.id, tenant_id: tenant.id })
    .first()
  return membership?.role ?? null
}

async function isOpen(tenant: Tenant) {
  const { is_active: isActive } = await Tenant.findOrFail(tenant.id)
  return isActive
}

/** The cookie a browser holds after opening `tenant`. */
async function cookieFor(user: User, tenant: Tenant) {
  const service = await app.container.make(JwtAuthTokensService)
  const tokens = await service.run({
    userId: user.id,
    authVersion: user.auth_version,
    tenantId: tenant.id,
  })
  return tokens.access_token
}

test.group('Workspace members', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  async function team() {
    const tenant = await createTenant('team')
    const [owner, admin, otherAdmin, member] = await Promise.all(
      ['owner', 'admin', 'other-admin', 'member'].map((name) => createUser(`team-${name}`))
    )
    await join(owner, tenant, 'owner')
    await join(admin, tenant, 'admin')
    await join(otherAdmin, tenant, 'admin')
    await join(member, tenant, 'member')
    return { tenant, owner, admin, otherAdmin, member }
  }

  test('lists the active workspace only, without deactivated accounts', async ({
    client,
    assert,
  }) => {
    const { tenant, member, otherAdmin } = await team()
    const elsewhere = await createTenant('elsewhere')
    await join(await createUser('stranger'), elsewhere, 'owner')
    await otherAdmin.merge({ is_deleted: true }).save()

    const response = await client.get('/api/v1/tenants/members').loginAs(member)

    response.assertStatus(200)
    assert.deepEqual(
      response.body().data.map(({ full_name, role }: Record<string, string>) => [full_name, role]),
      [
        ['team-owner', 'owner'],
        ['team-admin', 'admin'],
        ['team-member', 'member'],
      ]
    )
    assert.equal(response.body().meta.total, 3)

    const refused = await client
      .get('/api/v1/tenants/members')
      .header('x-tenant-id', String(elsewhere.id))
      .loginAs(member)
    refused.assertStatus(403)
    assert.equal(tenant.name, 'team')
  })

  test('lets an owner change any role', async ({ client, assert }) => {
    const { tenant, owner, admin, member } = await team()

    for (const [user, role] of [
      [member, 'admin'],
      [admin, 'member'],
      [member, 'owner'],
    ] as const) {
      const response = await client
        .patch(`/api/v1/tenants/members/${user.id}`)
        .json({ role })
        .loginAs(owner)
      response.assertStatus(200)
      assert.equal(await roleOf(user, tenant), role)
    }
  })

  test('keeps admins away from other admins, owners and their own promotion', async ({
    client,
    assert,
  }) => {
    const { tenant, owner, admin, otherAdmin, member } = await team()

    for (const [user, role] of [
      [admin, 'owner'],
      [member, 'admin'],
      [otherAdmin, 'member'],
      [owner, 'member'],
    ] as const) {
      const before = await roleOf(user, tenant)
      const response = await client
        .patch(`/api/v1/tenants/members/${user.id}`)
        .json({ role })
        .loginAs(admin)
      response.assertStatus(403)
      assert.equal(await roleOf(user, tenant), before)
    }

    for (const user of [owner, otherAdmin]) {
      const response = await client.delete(`/api/v1/tenants/members/${user.id}`).loginAs(admin)
      response.assertStatus(403)
      assert.isNotNull(await roleOf(user, tenant))
    }

    const removed = await client.delete(`/api/v1/tenants/members/${member.id}`).loginAs(admin)
    removed.assertStatus(204)
    assert.isNull(await roleOf(member, tenant))
  })

  test('gives plain members no power over others', async ({ client, assert }) => {
    const { tenant, admin, member } = await team()
    const colleague = await createUser('colleague')
    await join(colleague, tenant, 'member')

    const promote = await client
      .patch(`/api/v1/tenants/members/${member.id}`)
      .json({ role: 'admin' })
      .loginAs(member)
    promote.assertStatus(403)

    for (const user of [admin, colleague]) {
      const response = await client.delete(`/api/v1/tenants/members/${user.id}`).loginAs(member)
      response.assertStatus(403)
      assert.isNotNull(await roleOf(user, tenant))
    }
  })

  test('does not reach people of another workspace', async ({ client, assert }) => {
    const { owner } = await team()
    const elsewhere = await createTenant('elsewhere')
    const stranger = await createUser('stranger')
    await join(stranger, elsewhere, 'member')

    const update = await client
      .patch(`/api/v1/tenants/members/${stranger.id}`)
      .json({ role: 'admin' })
      .loginAs(owner)
    update.assertStatus(404)

    const remove = await client.delete(`/api/v1/tenants/members/${stranger.id}`).loginAs(owner)
    remove.assertStatus(404)
    assert.equal(await roleOf(stranger, elsewhere), 'member')
  })

  test('never leaves a workspace without an active owner', async ({ client, assert }) => {
    const { tenant, owner, member } = await team()
    const gone = await createUser('gone-owner')
    await join(gone, tenant, 'owner')
    await gone.merge({ is_deleted: true }).save()

    const leave = await client.delete(`/api/v1/tenants/members/${owner.id}`).loginAs(owner)
    leave.assertStatus(400)
    const stepDown = await client
      .patch(`/api/v1/tenants/members/${owner.id}`)
      .json({ role: 'member' })
      .loginAs(owner)
    stepDown.assertStatus(400)
    assert.equal(await roleOf(owner, tenant), 'owner')

    await client
      .patch(`/api/v1/tenants/members/${member.id}`)
      .json({ role: 'owner' })
      .loginAs(owner)
    const handedOver = await client.delete(`/api/v1/tenants/members/${owner.id}`).loginAs(owner)
    handedOver.assertStatus(204)
    assert.isNull(await roleOf(owner, tenant))
  })

  test('rejects an unknown role', async ({ client }) => {
    const { owner, member } = await team()

    const response = await client
      .patch(`/api/v1/tenants/members/${member.id}`)
      .header('Accept', 'application/json')
      .json({ role: 'root' })
      .loginAs(owner)

    response.assertStatus(422)
  })

  test('moves the browser to another workspace after leaving', async ({ client, assert }) => {
    const { tenant, member } = await team()
    const home = await createTenant('home')
    await join(member, home, 'owner')

    const response = await client
      .delete(`/members/${member.id}`)
      .withCsrfToken()
      .cookie(JWT_COOKIE_NAME, await cookieFor(member, tenant))
      .header('Accept', BROWSER)
      .redirects(0)

    response.assertStatus(302)
    assert.equal(response.header('location'), '/settings?tab=workspaces')
    assert.isNull(await roleOf(member, tenant))

    const page = await client
      .get('/members')
      .cookie(JWT_COOKIE_NAME, response.cookie(JWT_COOKIE_NAME)!.value)
      .header('Accept', BROWSER)
    page.assertStatus(200)
    assert.include(page.text(), 'team-member@example.com')
    assert.notInclude(page.text(), 'team-owner@example.com')
  })

  test('opens another workspace when the one in the cookie is gone', async ({ client, assert }) => {
    const { tenant, member } = await team()
    const home = await createTenant('home')
    await join(member, home, 'owner')
    const cookie = await cookieFor(member, tenant)
    await Membership.query().where({ user_id: member.id, tenant_id: tenant.id }).delete()

    // A write never lands in a workspace nobody chose.
    const write = await client
      .post('/members/invitations')
      .withCsrfToken()
      .json({ email: 'someone@example.com', role: 'member' })
      .cookie(JWT_COOKIE_NAME, cookie)
      .header('Accept', BROWSER)
      .redirects(0)
    assert.isString(write.flashMessage('error'))

    const page = await client
      .get('/members')
      .cookie(JWT_COOKIE_NAME, cookie)
      .header('Accept', BROWSER)
    page.assertStatus(200)
    assert.isNotEmpty(page.cookie(JWT_COOKIE_NAME)!.value)
    assert.include(page.text(), 'team-member@example.com')

    const api = await client
      .get('/api/v1/tenants/members')
      .bearerToken(cookie)
      .header('Accept', 'application/json')
    api.assertStatus(403)
  })

  test('sends a person without a workspace to create one', async ({ client, assert }) => {
    const user = await createUser('homeless')

    const response = await client
      .get('/members')
      .loginAs(user)
      .header('Accept', BROWSER)
      .redirects(0)

    response.assertStatus(302)
    assert.equal(response.header('location'), '/settings?tab=workspaces')
  })

  test('makes an account hand over shared workspaces before it is deleted', async ({
    client,
    assert,
  }) => {
    const { tenant, owner, member } = await team()
    const alone = await createTenant('alone')
    await join(owner, alone, 'owner')
    const payload = { current_password: 'password123', confirmation: 'DELETE' }

    const refused = await client.delete('/api/v1/me').loginAs(owner).json(payload)
    refused.assertStatus(400)
    assert.include(refused.body().message, 'team')
    assert.isNotNull(await User.find(owner.id))
    assert.isTrue(await isOpen(alone))

    await Membership.query()
      .where({ user_id: member.id, tenant_id: tenant.id })
      .update({ role: 'owner' })
    const deleted = await client.delete('/api/v1/me').loginAs(owner).json(payload)
    deleted.assertStatus(204)

    assert.isNull(await roleOf(owner, tenant))
    assert.isTrue(await isOpen(tenant))
    assert.isFalse(await isOpen(alone))
  })
})
