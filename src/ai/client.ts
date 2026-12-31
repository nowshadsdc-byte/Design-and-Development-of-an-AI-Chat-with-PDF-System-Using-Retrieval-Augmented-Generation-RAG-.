import type { AIConfig } from './config'

/** The provider answered with an error, or with something unusable */
export class ProviderError extends Error {
  constructor(
    message: string,
    public status?: number,
    public retryAfterMs?: number,
  ) {
    super(message)
  }
}

export type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: unknown }

type RequestOptions = {
  timeoutMs?: number
  /** Extra attempts after rate limits and temporary server errors */
  retries?: number
}

const MAX_WAIT_MS = 30_000
const EMBED_BATCH = 50
const EMBED_CONCURRENCY = 4

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const request = async (
  config: AIConfig,
  path: string,
  body: object,
  timeoutMs: number,
): Promise<any> => {
  const response = await fetch(`${config.baseUrl}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {}),
    },
    body: JSON.stringify(body),
    redirect: 'error',
    signal: AbortSignal.timeout(timeoutMs),
  })

  const text = await response.text()
  let json: any = null
  try {
    json = JSON.parse(text)
  } catch {
    // handled below
  }

  if (!response.ok) {
    // Gemini wraps its error object in an array
    const error = (Array.isArray(json) ? json[0] : json)?.error ?? json
    const detail = typeof error === 'string' ? error : error?.message
    throw new ProviderError(
      `HTTP ${response.status}: ${typeof detail === 'string' ? detail : response.statusText || 'request failed'}`,
      response.status,
      Number(response.headers.get('retry-after')) * 1000 || undefined,
    )
  }
  if (!json) throw new ProviderError('The server did not return JSON. Check the base URL.')
  return json
}

const post = async (
  config: AIConfig,
  path: string,
  body: object,
  { timeoutMs = 60_000, retries = 0 }: RequestOptions = {},
): Promise<any> => {
  for (let attempt = 0; ; attempt++) {
    try {
      return await request(config, path, body, timeoutMs)
    } catch (error) {
      const status = error instanceof ProviderError ? error.status : undefined
      const temporary = status === 429 || (status !== undefined && status >= 500)
      if (!temporary || attempt >= retries) throw error
      const wait = (error as ProviderError).retryAfterMs ?? 2000 * 2 ** attempt
      await sleep(Math.min(wait, MAX_WAIT_MS))
    }
  }
}

export const chat = async (
  config: AIConfig,
  messages: ChatMessage[],
  options?: RequestOptions,
): Promise<string> => {
  const json = await post(config, '/chat/completions', { model: config.model, messages }, options)
  const answer = json.choices?.[0]?.message?.content
  if (typeof answer !== 'string' || !answer.trim()) {
    throw new ProviderError('The model returned no text.')
  }
  return answer.trim()
}

/** Runs `task` for every item, a few at a time, and keeps the order of the results */
export const mapLimited = async <T, R>(
  items: T[],
  limit: number,
  task: (item: T) => Promise<R>,
): Promise<R[]> => {
  const results = new Array<R>(items.length)
  let next = 0
  const worker = async () => {
    while (next < items.length) {
      const index = next++
      results[index] = await task(items[index])
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
  return results
}

/** One vector per input, in the same order */
export const embed = async (
  config: AIConfig,
  inputs: string[],
  options?: RequestOptions,
): Promise<number[][]> => {
  const send = async (input: string | string[]): Promise<number[][]> => {
    const json = await post(
      config,
      '/embeddings',
      {
        model: config.model,
        input,
        ...(config.dimensions ? { dimensions: config.dimensions } : {}),
      },
      options,
    )
    return [...(json.data ?? [])]
      .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
      .map((item) => item.embedding)
  }

  const vectors: number[][] = []
  for (let start = 0; start < inputs.length; start += EMBED_BATCH) {
    const batch = inputs.slice(start, start + EMBED_BATCH)
    let result = await send(batch)
    // Some models merge a list of inputs into a single vector: send them one by one instead
    if (result.length !== batch.length) {
      result = await mapLimited(batch, EMBED_CONCURRENCY, async (text) => (await send(text))[0])
    }
    vectors.push(...result)
  }

  if (vectors.some((vector) => !vector?.length)) {
    throw new ProviderError('The model returned no vector.')
  }
  return vectors
}

const EMPTY_PAGE = '[EMPTY]'

/** OCR: the text in an image (data URL), or an empty string when there is none */
export const readImage = async (
  config: AIConfig,
  image: string,
  options?: RequestOptions,
): Promise<string> => {
  if (config.provider === 'mistral') {
    const json = await post(
      config,
      '/ocr',
      { model: config.model, document: { type: 'image_url', image_url: image } },
      options,
    )
    return (json.pages ?? [])
      .map((page: any) => page.markdown ?? '')
      .join('\n')
      .trim()
  }

  const text = await chat(
    config,
    [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Transcribe all text in this image exactly, in its original language. Return only the text. If there is no text, return ${EMPTY_PAGE}.`,
          },
          { type: 'image_url', image_url: { url: image } },
        ],
      },
    ],
    options,
  )
  return text === EMPTY_PAGE ? '' : text
}
