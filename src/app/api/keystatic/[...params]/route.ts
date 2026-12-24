import { makeRouteHandler } from '@keystatic/next/route-handler'
import { canUseKeystatic } from '@/lib/keystatic-access'
import config from '../../../../../keystatic.config'

const handlers = makeRouteHandler({ config })

// This API reads and writes files, and Keystatic itself asks for no login in
// local storage mode, so the page's own check is not enough.
function requireLogin(handler: typeof handlers.GET): typeof handlers.GET {
  return async (...args) => {
    if (!(await canUseKeystatic())) return new Response('Unauthorized', { status: 401 })
    return handler(...args)
  }
}

export const GET = requireLogin(handlers.GET)
export const POST = requireLogin(handlers.POST)
