import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { setTimeout as sleep } from 'node:timers/promises'

import app from '@adonisjs/core/services/app'

/**
 * Runs the real `queue:listen` command in its own process and returns the
 * function that stops it.
 */
export function startListener(queueName: string, env: NodeJS.ProcessEnv = {}) {
  const listener = spawn(
    process.execPath,
    ['--import=@poppinss/ts-exec', 'ace.js', 'queue:listen', `--queue=${queueName}`],
    { cwd: app.makePath(), env: { ...process.env, ...env }, stdio: 'ignore' }
  )

  return async () => {
    if (listener.exitCode === null) {
      listener.kill('SIGKILL')
      await once(listener, 'exit')
    }
  }
}

/**
 * Polls for up to 20 seconds, enough for the listener to boot.
 */
export async function waitFor<T>(read: () => Promise<T> | T) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const value = await read()
    if (value) return value
    await sleep(100)
  }
  return null
}
