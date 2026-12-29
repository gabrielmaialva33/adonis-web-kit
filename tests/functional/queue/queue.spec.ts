import redis from '@adonisjs/redis/services/main'
import queue from '@rlanz/bull-queue/services/main'
import { test } from '@japa/runner'

import { startListener, waitFor } from '#tests/functional/queue/listener'
import RecordMessageJob from '#tests/functional/queue/record_message_job'

/**
 * pnpm-workspace.yaml runs @rlanz/bull-queue on a newer bullmq major than it
 * asks for. These tests are what makes that override safe to keep.
 */
test.group('Queue', (group) => {
  group.setup(() => startListener('specs'))

  test('should run a dispatched job in the queue:listen process', async ({ assert }) => {
    await queue.dispatch(
      RecordMessageJob,
      { key: 'specs:handled', message: 'hello' },
      { queueName: 'specs' }
    )

    assert.equal(await waitFor(() => redis.get('specs:handled')), 'handled hello')
  })

  test('should call rescue once the attempts run out', async ({ assert }) => {
    const job = await queue.dispatch(
      RecordMessageJob,
      { key: 'specs:rescued', message: 'hello', fail: true },
      { queueName: 'specs', attempts: 2 }
    )

    assert.equal(await waitFor(() => redis.get('specs:rescued')), 'rescued hello')
    assert.equal(await job.getState(), 'failed')
  })
})
