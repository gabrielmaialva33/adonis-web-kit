import {
  DiskSpaceCheck,
  HealthChecks,
  MemoryHeapCheck,
  MemoryRSSCheck,
} from '@adonisjs/core/health'
import { DbCheck, DbConnectionCountCheck } from '@adonisjs/lucid/database'
import { RedisCheck } from '@adonisjs/redis'
import redis from '@adonisjs/redis/services/main'
import db from '@adonisjs/lucid/services/db'

export const healthChecks = new HealthChecks().register([
  new DiskSpaceCheck(),

  /**
   * The stock thresholds are absolute (fail above ~350 MB of RSS), which any
   * real Node process blows past — a dev server with HMR and source maps sits
   * around 1.5 GB, so `/api/v1/health` answered 503 permanently. Percentages
   * scale with the host instead, and are what actually indicates trouble.
   */
  new MemoryHeapCheck().warnWhenExceedsPercentage(80).failWhenExceedsPercentage(90),
  new MemoryRSSCheck().warnWhenExceedsPercentage(70).failWhenExceedsPercentage(85),

  new RedisCheck(redis.connection()),
  new DbCheck(db.connection()),

  /**
   * PostgreSQL counts every client of the server here, other apps and replicas
   * included, so the stock limit of 15 answered 503 on a healthy instance. Warn
   * near the default `max_connections` of 100 and never fail: once connections
   * really run out, the check above is the one that breaks.
   */
  new DbConnectionCountCheck(db.connection())
    .warnWhenExceeds(80)
    .failWhenExceeds(Number.POSITIVE_INFINITY),
])
