import type { PayloadRequest } from 'payload'

import { userIsAdmin } from '@/access/isAdmin'
import { ProviderError } from '@/ai/client'

import { RagError } from './errors'

/**
 * Errors of the AI provider can mention account details, so only administrators see them.
 * Everyone else gets a general message; the details are logged.
 */
export const toPublicError = (error: unknown, req: PayloadRequest): unknown => {
  if (error instanceof RagError) {
    if (error.cause) req.payload.logger.warn({ err: error.cause, msg: error.message })
    return error
  }

  const fromProvider =
    error instanceof ProviderError ||
    (error instanceof Error && (error.name === 'TimeoutError' || error.message === 'fetch failed'))
  if (!fromProvider) return error

  req.payload.logger.error({ err: error, msg: 'AI provider request failed' })
  if (userIsAdmin(req.user)) {
    return new RagError(`AI provider: ${(error as Error).message}`.slice(0, 400), 502)
  }
  return error instanceof ProviderError && error.status === 429
    ? new RagError('The AI service is busy. Please try again in a minute.', 503)
    : new RagError('The AI service is not available right now. Please try again later.', 502)
}
