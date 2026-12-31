/**
 * AI provider presets, shared by the admin UI (client) and the server.
 * Every provider speaks the OpenAI-compatible protocol, except Mistral OCR (`/ocr`).
 */

export const AI_SECTIONS = ['llm', 'embedding', 'ocr'] as const
export type AISection = (typeof AI_SECTIONS)[number]

export type AIProvider = {
  label: string
  value: string
  /** Default API base URL */
  baseUrl?: string
  /** Admins may enter their own base URL (local servers) */
  customBaseUrl?: boolean
  /** The provider works without an API key */
  keyOptional?: boolean
  /** Suggested models. A provider without an entry for a section is not offered there. */
  models: Partial<Record<AISection, string[]>>
}

export const AI_PROVIDERS: AIProvider[] = [
  {
    label: 'Google Gemini',
    value: 'gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    models: {
      llm: ['gemini-3.8-flash'],
      embedding: ['gemini-embedding-2', 'gemini-embedding-001'],
      ocr: ['gemini-3.8-flash'],
    },
  },
  {
    label: 'OpenAI',
    value: 'openai',
    baseUrl: 'https://api.openai.com/v1',
    models: {
      llm: ['gpt-6-luna', 'gpt-6.1-terra', 'gpt-6.2-sol', 'gpt-6.3-astra'],
      embedding: ['text-embedding-3-small', 'text-embedding-3-large'],
      ocr: ['gpt-6-luna', 'gpt-6.1-terra'],
    },
  },
  {
    label: 'Hugging Face',
    value: 'huggingface',
    baseUrl: 'https://router.huggingface.co/v1',
    models: { llm: [], embedding: ['Qwen/Qwen3-Embedding-8B'], ocr: [] },
  },
  {
    label: 'OpenRouter',
    value: 'openrouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    models: { llm: [], embedding: [], ocr: [] },
  },
  {
    label: 'Mistral OCR',
    value: 'mistral',
    baseUrl: 'https://api.mistral.ai/v1',
    models: { ocr: ['mistral-ocr-latest'] },
  },
  {
    label: 'Ollama (local)',
    value: 'ollama',
    baseUrl: 'http://localhost:11434/v1',
    customBaseUrl: true,
    keyOptional: true,
    models: {
      llm: ['qwen2.5'],
      embedding: ['nomic-embed-text'],
      ocr: ['qwen3-vl:8b'],
    },
  },
  {
    label: 'Custom (OpenAI-compatible)',
    value: 'custom',
    customBaseUrl: true,
    keyOptional: true,
    models: { llm: [], embedding: [], ocr: [] },
  },
]

export const getProvider = (value: unknown): AIProvider | undefined =>
  AI_PROVIDERS.find((provider) => provider.value === value)

export const providersFor = (section: AISection): AIProvider[] =>
  AI_PROVIDERS.filter((provider) => provider.models[section])

/** Values of one settings tab, as stored or as currently typed in the form */
export type AISectionValues = {
  enabled?: boolean | null
  provider?: string | null
  model?: string | null
  baseUrl?: string | null
  apiKey?: string | null
  dimensions?: number | null
}

/** The base URL requests go to. A custom URL only counts for providers that allow one. */
export const resolveBaseUrl = (values: AISectionValues): string => {
  const provider = getProvider(values.provider)
  const custom = provider?.customBaseUrl ? values.baseUrl?.trim() : ''
  return (custom || provider?.baseUrl || '').replace(/\/+$/, '')
}

/** What still has to be filled in before this section can be used; empty when complete */
export const missingSettings = (values: AISectionValues): string[] => {
  const provider = getProvider(values.provider)
  if (!provider) return ['Provider']
  const missing: string[] = []
  if (!values.model?.trim()) missing.push('Model')
  if (!resolveBaseUrl(values)) missing.push('Base URL')
  if (!provider.keyOptional && !values.apiKey?.trim()) missing.push('API Key')
  return missing
}

/** Saved keys are shown to the admin panel as this prefix plus their last 4 characters */
export const KEY_MASK = '••••••••'
