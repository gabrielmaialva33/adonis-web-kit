import type { ApplicationService } from '@adonisjs/core/types'

/**
 * Sends `mail.sendLater()` through the queue instead of the in-memory default,
 * which loses pending messages when the process stops. `queue:listen` delivers
 * them.
 */
export default class MailQueueProvider {
  constructor(protected app: ApplicationService) {}

  async boot() {
    const mail = await this.app.container.make('mail.manager')

    mail.setMessenger((mailer) => ({
      queue: async (compiled, config) => {
        const queue = await this.app.container.make('rlanz/queue')
        const { default: SendMailJob } = await import('#shared/jobs/send_mail_job')

        return queue.dispatch(
          SendMailJob,
          { mailer: mailer.name as any, mail: compiled, config },
          {
            backoff: { type: 'exponential', delay: 5000 },
            /**
             * Account emails contain raw tokens that the database only stores
             * as HMACs. Do not keep them in Redis after the last attempt.
             */
            removeOnComplete: true,
            removeOnFail: true,
          }
        )
      },
    }))
  }
}
