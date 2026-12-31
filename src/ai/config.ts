import type { Payload, PayloadRequest } from 'payload'

import {
  type AISection,
  type AISectionValues,
  KEY_MASK,
  missingSettings,
  resolveBaseUrl,
} from './providers'
import { decryptKey, maskKey } from './secrets'

export type AIConfig = {
  provider: string
  model: string
  baseUrl: string
  apiKey: string | null
  /** Embedding only: requested vector size, null for the model's default */
  dimensions: number | null
}

type StoredSettings = Partial<Record<AISection, AISectionValues>>

/** The stored row without field hooks: API keys are still encrypted here */
export const readStoredSettings = async (
  payload: Payload,
  req?: PayloadRequest,
): Promise<StoredSettings> =>
  ((await payload.db.findGlobal({ slug: 'ai-settings', req })) || {}) as StoredSettings

export type KeyResolution = { key: string | null; error?: string }

/**
 * Turns a submitted API key into the real one. The admin form only ever holds the masked
 * key; it stands for the saved key as long as requests still go to the same place, so a
 * saved key is never sent to a different provider or server.
 */
export const resolveSubmittedKey = (
  payload: Payload,
  submitted: AISectionValues,
  stored: AISectionValues | undefined,
): KeyResolution => {
  const value = submitted.apiKey?.trim()
  if (!value) return { key: null }
  if (!value.includes(KEY_MASK[0])) return { key: value }

  const saved = decryptKey(payload, stored?.apiKey)
  if (!saved || value !== maskKey(saved)) {
    return { key: null, error: 'Please enter the complete API key again.' }
  }
  if (
    submitted.provider !== stored?.provider ||
    resolveBaseUrl(submitted) !== resolveBaseUrl(stored ?? {})
  ) {
    return {
      key: null,
      error: 'The provider or base URL changed. Enter the API key again or clear the field.',
    }
  }
  return { key: saved }
}

export const toAIConfig = (values: AISectionValues, apiKey: string | null): AIConfig => ({
  provider: values.provider || '',
  model: values.model?.trim() || '',
  baseUrl: resolveBaseUrl(values),
  apiKey,
  dimensions: values.dimensions || null,
})

/**
 * Server-only: the saved settings for one AI service, with the decrypted API key.
 * Returns null when the service is not set up (or OCR is switched off).
 */
export const getAIConfig = async (
  payload: Payload,
  section: AISection,
): Promise<AIConfig | null> => {
  const values = (await readStoredSettings(payload))[section]
  if (!values || (section === 'ocr' && !values.enabled)) return null

  const apiKey = decryptKey(payload, values.apiKey)
  if (missingSettings({ ...values, apiKey }).length) return null
  return toAIConfig(values, apiKey)
}
