import { APIError } from 'payload'

/** An error whose message is meant for the person using the chat */
export class RagError extends APIError {
  constructor(message: string, status = 400, cause?: unknown) {
    super(message, status, null, true)
    // Kept for the server log
    if (cause) this.cause = cause
  }
}
