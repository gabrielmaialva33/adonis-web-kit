import { type ChildProcess, spawn } from 'node:child_process'
import { once } from 'node:events'
import { setTimeout as sleep } from 'node:timers/promises'

import app from '@adonisjs/core/services/app'
import redis from '@adonisjs/redis/services/main'
import queue from '@rlanz/bull-queue/services/main'
import { test } from '@japa/runner'

import RecordMessageJob from '#tests/functional/queue/record_message_job'

async function waitForValue(key: string) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const value = await redis.get(key)
    if (value) return value
    await sleep(100)
  }
  return null
}

/**
 * pnpm-workspace.yaml runs @rlanz/bull-queue on a newer bullmq major than it
 * asks for. These tests are what makes that override safe to keep.
 */
test.group('Queue', (group) => {
  let listener: ChildProcess

  group.setup(() => {
    listener = spawn(
      process.execPath,
      ['--import=@poppinss/ts-exec', 'ace.js', 'queue:listen', '--queue=specs'],
      { cwd: app.makePath(), env: process.env, stdio: 'ignore' }
    )

    return async () => {
      if (listener.exitCode === null) {
        listener.kill('SIGKILL')
        await once(listener, 'exit')
      }
    }
  })

  test('should run a dispatched job in the queue:listen process', async ({ assert }) => {
    await queue.dispatch(
      RecordMessageJob,
      { key: 'specs:handled', message: 'hello' },
      { queueName: 'specs' }
    )

    assert.equal(await waitForValue('specs:handled'), 'handled hello')
  })

  test('should call rescue once the attempts run out', async ({ assert }) => {
    const job = await queue.dispatch(
      RecordMessageJob,
      { key: 'specs:rescued', message: 'hello', fail: true },
      { queueName: 'specs', attempts: 2 }
    )

    assert.equal(await waitForValue('specs:rescued'), 'rescued hello')
    assert.equal(await job.getState(), 'failed')
  })
})
