import redis from '@adonisjs/redis/services/main'
import { Job } from '@rlanz/bull-queue'

interface RecordMessagePayload {
  key: string
  message: string
  fail?: boolean
}

/**
 * Fixture for queue.spec.ts. It runs in the `queue:listen` process, so it
 * reports back through Redis.
 */
export default class RecordMessageJob extends Job {
  static get $$filepath() {
    return import.meta.url
  }

  async handle({ key, message, fail }: RecordMessagePayload) {
    if (fail) {
      throw new Error('Expected failure')
    }
    await redis.set(key, `handled ${message}`)
  }

  async rescue({ key, message }: RecordMessagePayload) {
    await redis.set(key, `rescued ${message}`)
  }
}
