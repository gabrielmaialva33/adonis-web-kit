import type { HttpContext } from '@adonisjs/core/http'

import BaseException from '#exceptions/base_exception'
import { flashErrorAndGoBack, isPageRequest } from '#shared/http/page_request'

export default class ForbiddenException extends BaseException {
  static status = 403

  /**
   * API clients get the JSON body. A person in the browser gets a page, or
   * stays where they were with the reason when an action was refused.
   */
  async handle(error: this, ctx: HttpContext) {
    if (!isPageRequest(ctx)) return super.handle(error, ctx)

    if (ctx.request.method() === 'GET') {
      ctx.response.status(error.status)
      return ctx.response.send(await ctx.inertia.render('errors/forbidden', {}))
    }

    return flashErrorAndGoBack(ctx, error.message)
  }
}
