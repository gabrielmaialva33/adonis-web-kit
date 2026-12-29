import { once } from 'node:events'
import { type AddressInfo, createServer } from 'node:net'

import testUtils from '@adonisjs/core/services/test_utils'
import redis from '@adonisjs/redis/services/main'
import { test } from '@japa/runner'

import User from '#modules/users/models/user'
import { startListener, waitFor } from '#tests/functional/queue/listener'

/**
 * Accepts every message and keeps its decoded source.
 */
async function startSmtpServer() {
  const messages: string[] = []
  const server = createServer((socket) => {
    let data: string | null = null
    socket.on('error', () => {})
    socket.write('220 test ESMTP\r\n')
    socket.on('data', (chunk) => {
      if (data === null) {
        const command = chunk.toString().slice(0, 4).toUpperCase()
        if (command === 'DATA') data = ''
        socket.write(command === 'DATA' ? '354 go\r\n' : '250 ok\r\n')
        return
      }
      data += chunk.toString()
      if (data.endsWith('\r\n.\r\n')) {
        messages.push(data.replaceAll('=\r\n', '').replaceAll('=3D', '='))
        data = null
        socket.write('250 ok\r\n')
      }
    })
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  return { messages, server, port: (server.address() as AddressInfo).port }
}

const queuedMails = () => redis.keys('bull:default:[0-9]*')

test.group('Queued mail', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  test('should deliver the reset link from the worker and leave no token in Redis', async ({
    client,
    assert,
    cleanup,
  }) => {
    const smtp = await startSmtpServer()
    cleanup(() => void smtp.server.close())

    const user = await User.create({
      full_name: 'Queued Mail',
      email: 'queued-mail@example.com',
      password: 'password123',
    })

    const response = await client
      .post('/api/v1/sessions/forgot-password')
      .json({ email: user.email })
    response.assertStatus(202)
    assert.lengthOf(smtp.messages, 0)
    assert.isNotEmpty(await queuedMails())

    cleanup(
      startListener('default', {
        MAIL_MAILER: 'smtp',
        SMTP_HOST: '127.0.0.1',
        SMTP_PORT: String(smtp.port),
      })
    )

    const message = await waitFor(() => smtp.messages[0])
    assert.include(message, 'To: Queued Mail <queued-mail@example.com>')
    assert.include(message, 'Subject: Reset your password')
    assert.include(message, 'Hi Queued Mail,')
    assert.match(message!, /\/reset-password\?token=[\w-]{64}/)

    const removed = await waitFor(async () => {
      const pending = await queuedMails()
      return pending.length === 0
    })
    assert.isTrue(removed)
  })
})
