import type { HttpContext } from '@adonisjs/core/http'

/**
 * Whether a person is waiting for a page, rather than a client for JSON.
 *
 * Browsers and Inertia say so explicitly. A missing or wildcard Accept header
 * (curl, SDKs) counts as an API client.
 */
export function isPageRequest({ request }: HttpContext): boolean {
  if (request.url().startsWith('/api/')) return false
  return (
    Boolean(request.header('x-inertia')) || (request.header('accept') ?? '').includes('text/html')
  )
}

/** Refuses an action without leaving the page: the reason shows up as a toast. */
export function flashErrorAndGoBack(ctx: HttpContext, message: string) {
  ctx.session.flash('error', message)
  return ctx.response.redirect().back()
}
