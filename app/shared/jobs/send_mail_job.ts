import logger from '@adonisjs/core/services/logger'
import mail from '@adonisjs/mail/services/main'
import type { MailerContract, MailersList } from '@adonisjs/mail/types'
import { Job } from '@rlanz/bull-queue'

type CompiledMail = Parameters<MailerContract<any>['sendLaterCompiled']>[0]

export interface SendMailPayload {
  mailer: keyof MailersList
  mail: CompiledMail
  config?: unknown
}

/**
 * Delivers an email queued with `mail.sendLater()`. The payload travels through
 * Redis as JSON, so notifications must hand their views plain values, not
 * models.
 */
export default class SendMailJob extends Job {
  static get $$filepath() {
    return import.meta.url
  }

  async handle({ mailer, mail: compiled, config }: SendMailPayload) {
    await mail.use(mailer).sendCompiled(compiled, config as any)
  }

  /**
   * Never log the views or the message body: they carry single-use links.
   */
  async rescue({ mailer, mail: compiled }: SendMailPayload, error: Error) {
    logger.error({ err: error, mailer, subject: compiled.message.subject }, 'Failed to send email')
  }
}
