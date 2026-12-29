import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import mail from '@adonisjs/mail/services/main'
import type { ApiRequest } from '@japa/api-client'
import { test } from '@japa/runner'
import { DateTime } from 'luxon'

import type IMembership from '#modules/tenants/interfaces/membership_interface'
import Membership from '#modules/tenants/models/membership'
import Tenant from '#modules/tenants/models/tenant'
import TenantInvitation from '#modules/tenants/models/tenant_invitation'
import InvitationNotification from '#modules/tenants/services/invitation_notification'
import User from '#modules/users/models/user'

const BROWSER = 'text/html,application/xhtml+xml'
const INVITATIONS = '/api/v1/tenants/invitations'

function createUser(name: string, email = `${name}@example.com`) {
  return User.create({ full_name: name, email, username: name, password: 'password123' })
}

async function expectStatus(request: ApiRequest, status: number) {
  const response = await request
  response.assertStatus(status)
}

test.group('Workspace invitations', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())
  group.each.setup(async () => {
    await limiter.clear()
    mail.fake()
    return () => mail.restore()
  })

  async function workspace(role: IMembership.Role = 'owner', name = 'studio') {
    const tenant = await Tenant.create({ name, slug: name, is_active: true })
    const user = await createUser(`${name}-${role}`)
    await Membership.create({ user_id: user.id, tenant_id: tenant.id, role })
    return { tenant, user }
  }

  const tokenOf = (url: string) => url.split('/invitations/')[1]

  test('invites by email and by link, and keeps only the hash of the token', async ({
    client,
    assert,
  }) => {
    const { mails } = mail.fake()
    const { tenant, user } = await workspace()

    const response = await client
      .post(INVITATIONS)
      .json({ email: ' New.Person@Example.com ', role: 'admin' })
      .loginAs(user)

    response.assertStatus(201)
    const { url, invitation, email_queued: emailQueued } = response.body()
    assert.isTrue(emailQueued)
    assert.equal(invitation.email, 'new.person@example.com')
    assert.notProperty(invitation, 'token_hash')

    mails.assertQueued(InvitationNotification, ({ message }) => {
      message.assertTo('new.person@example.com')
      message.assertSubject('studio-owner invited you to studio')
      message.assertHtmlIncludes(url)
      message.assertTextIncludes(url)
      return true
    })

    const stored = await TenantInvitation.findByOrFail('tenant_id', tenant.id)
    assert.notInclude(url, stored.token_hash)
    assert.lengthOf(tokenOf(url), 64)

    const list = await client.get(INVITATIONS).loginAs(user)
    assert.containsSubset(list.body().data, [
      { email: 'new.person@example.com', role: 'admin', invited_by: 'studio-owner' },
    ])
    assert.notInclude(JSON.stringify(list.body()), stored.token_hash)
  })

  test('still returns the link when the email cannot be queued', async ({
    client,
    assert,
    cleanup,
  }) => {
    const { user } = await workspace()
    const sendLater = mail.sendLater
    mail.sendLater = async () => {
      throw new Error('queue down')
    }
    cleanup(() => {
      mail.sendLater = sendLater
    })

    const response = await client
      .post(INVITATIONS)
      .json({ email: 'link-only@example.com', role: 'member' })
      .loginAs(user)

    response.assertStatus(201)
    assert.isFalse(response.body().email_queued)
    assert.isString(response.body().url)
  })

  test('lets admins invite members but not admins, and members nobody', async ({
    client,
    assert,
  }) => {
    const { tenant, user: admin } = await workspace('admin')
    const member = await createUser('studio-member')
    await Membership.create({ user_id: member.id, tenant_id: tenant.id, role: 'member' })

    const invite = (role: string, user: User) =>
      client
        .post(INVITATIONS)
        .header('Accept', 'application/json')
        .json({ email: `${role}@example.com`, role })
        .loginAs(user)

    await expectStatus(invite('member', admin), 201)
    await expectStatus(invite('admin', admin), 403)
    await expectStatus(invite('owner', admin), 422)
    await expectStatus(invite('member', member), 403)
    await expectStatus(client.get(INVITATIONS).loginAs(member), 403)

    assert.lengthOf(await TenantInvitation.query().where('tenant_id', tenant.id), 1)
  })

  test('does not let an admin replace or revoke the invitation of an admin', async ({
    client,
    assert,
  }) => {
    const { tenant, user: owner } = await workspace()
    const admin = await createUser('studio-admin')
    await Membership.create({ user_id: admin.id, tenant_id: tenant.id, role: 'admin' })
    const created = await client
      .post(INVITATIONS)
      .json({ email: 'future-admin@example.com', role: 'admin' })
      .loginAs(owner)

    const replace = await client
      .post(INVITATIONS)
      .json({ email: 'future-admin@example.com', role: 'member' })
      .loginAs(admin)
    replace.assertStatus(403)

    const path = `${INVITATIONS}/${created.body().invitation.id}`
    await expectStatus(client.delete(path).loginAs(admin), 403)
    const pending = await TenantInvitation.findByOrFail('tenant_id', tenant.id)
    assert.equal(pending.role, 'admin')
    await expectStatus(client.delete(path).loginAs(owner), 204)
    assert.isNull(await TenantInvitation.findBy('tenant_id', tenant.id))
  })

  test('does not reach invitations of another workspace', async ({ client, assert }) => {
    const { user } = await workspace()
    const other = await workspace('owner', 'rival')
    const created = await client
      .post(INVITATIONS)
      .json({ email: 'rival-guest@example.com', role: 'member' })
      .loginAs(other.user)

    const list = await client.get(INVITATIONS).loginAs(user)
    assert.deepEqual(list.body().data, [])

    const revoke = await client
      .delete(`${INVITATIONS}/${created.body().invitation.id}`)
      .loginAs(user)
    revoke.assertStatus(404)
  })

  test('refuses to invite someone who is already in', async ({ client }) => {
    const { tenant, user } = await workspace()
    const member = await createUser('already-in')
    await Membership.create({ user_id: member.id, tenant_id: tenant.id, role: 'member' })

    const response = await client
      .post(INVITATIONS)
      .json({ email: member.email, role: 'member' })
      .loginAs(user)

    response.assertStatus(400)
  })

  test('accepts once, only for the invited address', async ({ client, assert }) => {
    const { tenant, user: owner } = await workspace()
    const guest = await createUser('guest-person')
    const impostor = await createUser('impostor')
    const created = await client
      .post(INVITATIONS)
      .json({ email: guest.email, role: 'admin' })
      .loginAs(owner)
    const token = tokenOf(created.body().url)
    const accept = (user: User) =>
      client.post(`${INVITATIONS}/accept`).json({ token }).loginAs(user)

    await expectStatus(accept(impostor), 403)

    const accepted = await accept(guest)
    accepted.assertStatus(200)
    assert.containsSubset(accepted.body().tenant, { id: tenant.id, role: 'admin' })

    const members = await client
      .get('/api/v1/tenants/members')
      .bearerToken(accepted.body().auth.access_token)
    assert.equal(members.body().meta.total, 2)

    await expectStatus(accept(guest), 400)
  })

  test('refuses links that expired, were replaced, or belong to a closed workspace', async ({
    client,
  }) => {
    const { tenant, user: owner } = await workspace()
    const guest = await createUser('late-guest')
    const invite = async () => {
      const response = await client
        .post(INVITATIONS)
        .json({ email: guest.email, role: 'member' })
        .loginAs(owner)
      return tokenOf(response.body().url)
    }
    const accept = (token: string) =>
      client.post(`${INVITATIONS}/accept`).json({ token }).loginAs(guest)

    const replaced = await invite()
    const current = await invite()
    await expectStatus(accept(replaced), 400)

    const invitation = await TenantInvitation.findByOrFail('tenant_id', tenant.id)
    await invitation.merge({ expires_at: DateTime.now().minus({ minutes: 1 }) }).save()
    await expectStatus(accept(current), 400)

    await invitation.merge({ expires_at: DateTime.now().plus({ days: 1 }) }).save()
    await tenant.merge({ is_active: false }).save()
    await expectStatus(accept(current), 400)

    await tenant.merge({ is_active: true }).save()
    await expectStatus(accept(current), 200)
  })

  test('keeps the role of someone who joined another way meanwhile', async ({ client, assert }) => {
    const { tenant, user: owner } = await workspace()
    const guest = await createUser('early-guest')
    const created = await client
      .post(INVITATIONS)
      .json({ email: guest.email, role: 'member' })
      .loginAs(owner)
    await Membership.create({ user_id: guest.id, tenant_id: tenant.id, role: 'admin' })

    const accepted = await client
      .post(`${INVITATIONS}/accept`)
      .json({ token: tokenOf(created.body().url) })
      .loginAs(guest)

    accepted.assertStatus(200)
    assert.equal(accepted.body().tenant.role, 'admin')
  })

  test('limits how many invitations one person sends', async ({ client }) => {
    const { user } = await workspace()
    await limiter
      .use({ requests: 30, duration: '1 hour' })
      .set(`invitation_invitation_${user.id}`, 30, '1 hour')

    const response = await client
      .post(INVITATIONS)
      .json({ email: 'one-too-many@example.com', role: 'member' })
      .loginAs(user)

    response.assertStatus(429)
  })

  test('shows the invitation page to anyone with the link, and nothing without it', async ({
    client,
    assert,
  }) => {
    const { user: owner } = await workspace()
    const created = await client
      .post(INVITATIONS)
      .json({ email: 'visitor@example.com', role: 'member' })
      .loginAs(owner)

    const page = await client
      .get(`/invitations/${tokenOf(created.body().url)}`)
      .header('Accept', BROWSER)
    page.assertStatus(200)
    assert.include(page.text(), 'Join studio')

    const unknown = await client.get('/invitations/unknown').header('Accept', BROWSER)
    unknown.assertStatus(200)
    assert.include(unknown.text(), 'Invitation not available')
    assert.notInclude(unknown.text(), 'studio')
  })

  test('returns the link and the field errors to the members page', async ({ client, assert }) => {
    const { user } = await workspace()
    const invite = (email: string) =>
      client
        .post('/members/invitations')
        .withCsrfToken()
        .json({ email, role: 'member' })
        .loginAs(user)
        .header('Accept', BROWSER)
        .redirects(0)

    const sent = await invite('from-the-page@example.com')
    assert.equal(sent.header('location'), '/members')
    assert.containsSubset(sent.flashMessage('new_invitation'), {
      email: 'from-the-page@example.com',
      email_queued: true,
    })

    const refused = await invite(user.email)
    assert.containsSubset(refused.flashMessages(), {
      inputErrorsBag: { email: ['This person is already in the workspace'] },
    })
  })
})
