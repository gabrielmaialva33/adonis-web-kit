import { Exception } from '@adonisjs/core/exceptions'
import { type HttpContext } from '@adonisjs/core/http'

import { flashErrorAndGoBack, isPageRequest } from '#shared/http/page_request'

type ExceptionJSONResponse = {
  status: number
  message: string
}

export default class BaseException extends Exception {
  static status = 400

  /**
   * API clients get the JSON body. A person in the browser gets a page, or
   * stays where they were with the reason when an action was refused.
   */
  async handle(error: this, ctx: HttpContext) {
    if (isPageRequest(ctx)) {
      if (ctx.request.method() !== 'GET') return flashErrorAndGoBack(ctx, error.message)

      if (error.status === 403) {
        ctx.response.status(403).send(await ctx.inertia.render('errors/forbidden', {}))
        return
      }
      if (error.status === 404) {
        ctx.response.status(404).send(await ctx.inertia.render('errors/not_found', {}))
        return
      }
    }

    const response: ExceptionJSONResponse = {
      status: error.status,
      message: error.message,
    }
    ctx.response.status(error.status).json(response)
  }
}
