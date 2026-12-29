import { randomUUID } from 'node:crypto'

import { test } from '@japa/runner'

import { UserFactory } from '#database/factories/user_factory'
import Membership from '#modules/tenants/models/membership'
import Tenant from '#modules/tenants/models/tenant'
import env from '#start/env'

const baseURL = `http://${env.get('HOST')}:${env.get('PORT')}`

test.group('Workspace invitation', () => {
  test('goes from the invite button to a new account inside the workspace', async ({
    browser,
    assert,
  }) => {
    const id = randomUUID().slice(0, 8)
    const guestEmail = `guest-${id}@example.com`
    const owner = await UserFactory.merge({ password: 'password123' }).create()
    const tenant = await Tenant.create({ name: `Studio ${id}`, slug: `studio-${id}` })
    await Membership.create({ user_id: owner.id, tenant_id: tenant.id, role: 'owner' })

    const ownerContext = await browser.newContext({ baseURL })
    const page = await ownerContext.newPage()
    await page.goto('/login')
    await page.fill('input[name="uid"]', owner.email)
    await page.fill('input[name="password"]', 'password123')
    await page.click('button[type="submit"]')
    await page.waitForURL('**/dashboard')

    await page.goto('/members')
    await page.getByRole('button', { name: 'Invite' }).click()
    await page.getByLabel('Email').fill(owner.email)
    await page.getByRole('button', { name: 'Send invitation' }).click()
    await page.getByText('This person is already in the workspace').waitFor()

    await page.getByLabel('Email').fill(guestEmail)
    await page.getByRole('radio', { name: /admin/i }).click()
    await page.getByRole('button', { name: 'Send invitation' }).click()
    const url = await page.getByLabel('Invitation link').inputValue()
    await page.keyboard.press('Escape')
    await page.getByText('1 pending invitation').waitFor()

    const guestContext = await browser.newContext({ baseURL })
    const guest = await guestContext.newPage()
    await guest.goto(new URL(url).pathname)
    await guest.getByRole('heading', { name: `Join Studio ${id}` }).waitFor()
    await guest.getByRole('link', { name: 'Create account' }).click()
    await guest.waitForURL('**/register')
    assert.equal(await guest.inputValue('input[name="email"]'), guestEmail)
    await guest.fill('input[name="full_name"]', 'Invited Guest')
    await guest.fill('input[name="password"]', 'password123')
    await guest.fill('input[name="password_confirmation"]', 'password123')
    await guest.click('button[type="submit"]')

    // Back on the invitation, now signed in.
    await guest.getByRole('button', { name: 'Join workspace' }).click()
    await guest.waitForURL('**/dashboard')
    await guest.getByText(`You joined Studio ${id}.`).waitFor()

    await page.reload()
    await page.getByText('2 members').waitFor()
    await page.getByRole('button', { name: 'Actions for Invited Guest' }).click()
    await page.getByRole('menuitem', { name: 'Remove from workspace' }).click()
    await page.getByRole('button', { name: 'Remove from workspace' }).click()
    await page.getByText('1 member', { exact: true }).waitFor()

    // Still holding a cookie for the workspace they were removed from.
    await guest.goto('/members')
    await guest.getByText('(you)').waitFor()
    assert.equal(await guest.getByText(owner.email).count(), 0)

    await ownerContext.close()
    await guestContext.close()
  })
})
