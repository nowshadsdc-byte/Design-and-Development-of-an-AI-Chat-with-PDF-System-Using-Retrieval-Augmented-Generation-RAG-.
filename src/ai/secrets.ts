import type { Payload } from 'payload'

import { KEY_MASK } from './providers'

// Payload's cipher is unauthenticated, so a marker tells a good decryption from
// garbage (for example after PAYLOAD_SECRET was changed).
const MARKER = 'ai-key:'

export const encryptKey = (payload: Payload, key: string): string => payload.encrypt(MARKER + key)

/** Returns null when nothing is stored or the stored value cannot be decrypted */
export const decryptKey = (payload: Payload, stored?: string | null): string | null => {
  if (!stored) return null
  try {
    const text = payload.decrypt(stored)
    return text.startsWith(MARKER) ? text.slice(MARKER.length) : null
  } catch {
    return null
  }
}

export const maskKey = (key: string): string => KEY_MASK + (key.length >= 12 ? key.slice(-4) : '')
