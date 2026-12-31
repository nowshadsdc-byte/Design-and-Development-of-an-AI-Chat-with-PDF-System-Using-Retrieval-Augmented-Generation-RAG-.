// @vitest-environment node
import { createServer, type Server } from 'http'
import type { AddressInfo } from 'net'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { getAIConfig, readStoredSettings } from '@/ai/config'
import { type AISectionValues, KEY_MASK } from '@/ai/providers'
import { AISettings } from '@/globals/AISettings'
import config from '@/payload.config'

const KEY = 'test-key-123456-WXYZ'
const MASKED = `${KEY_MASK}WXYZ`

let payload: Payload
let server: Server
let baseUrl: string
let original: Record<string, unknown>
let lastRequest: { url?: string; auth?: string; body?: any } = {}

const save = (data: Record<string, unknown>) =>
  payload.updateGlobal({ slug: 'ai-settings', data: data as any })

const test = async (section: string, values: AISectionValues, role: string | null = 'admin') => {
  const endpoint = (AISettings.endpoints || [])[0]
  const response = await endpoint.handler({
    payload,
    user: role ? { role } : null,
    json: async () => ({ section, values }),
  } as any)
  return { status: response.status, ...(await response.json()) }
}

describe('AI settings', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    original = (await readStoredSettings(payload)) as Record<string, unknown>

    // Stand-in for an OpenAI-compatible provider
    server = createServer((req, res) => {
      let raw = ''
      req.on('data', (chunk) => (raw += chunk))
      req.on('end', () => {
        const body = JSON.parse(raw)
        lastRequest = { url: req.url, auth: req.headers.authorization, body }
        const send = (status: number, json: object) => {
          res.writeHead(status, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify(json))
        }
        if (req.headers.authorization !== `Bearer ${KEY}`) {
          return send(401, { error: { message: `Bad key: ${req.headers.authorization}` } })
        }
        if (req.url === '/v1/embeddings') {
          return send(200, { data: [{ embedding: Array(768).fill(0.1) }] })
        }
        const isImage = Array.isArray(body.messages[0].content)
        send(200, { choices: [{ message: { content: isImage ? 'RAG 4821' : 'OK' } }] })
      })
    })
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}/v1`
  })

  afterAll(async () => {
    // Put back exactly what was stored before (still encrypted)
    if (Object.keys(original).length) {
      await payload.db.updateGlobal({ slug: 'ai-settings', data: original })
    } else {
      const { drizzle, tables } = payload.db as any
      await drizzle.delete(tables.ai_settings)
    }
    await new Promise((resolve) => server.close(resolve))
  })

  it('stores keys encrypted and only returns them masked', async () => {
    const saved = await save({
      llm: { provider: 'custom', model: 'm', baseUrl, apiKey: KEY },
    })
    expect(saved.llm?.apiKey).toBe(MASKED)
    expect((await payload.findGlobal({ slug: 'ai-settings' })).llm?.apiKey).toBe(MASKED)

    const stored = (await readStoredSettings(payload)).llm?.apiKey
    expect(stored).toBeTruthy()
    expect(stored).not.toContain(KEY)
    expect((await getAIConfig(payload, 'llm'))?.apiKey).toBe(KEY)
  })

  it('keeps the key when the masked value or only another section is saved', async () => {
    await save({ llm: { provider: 'custom', model: 'm2', baseUrl, apiKey: MASKED } })
    await save({ embedding: { provider: 'ollama', model: 'nomic-embed-text' } })
    expect(await getAIConfig(payload, 'llm')).toMatchObject({ model: 'm2', apiKey: KEY })
  })

  it('never sends a saved key to another server', async () => {
    const other = { provider: 'custom', model: 'm', baseUrl: 'http://evil.test', apiKey: MASKED }
    await expect(save({ llm: other })).rejects.toThrow('provider or base URL changed')
    lastRequest = {}
    expect((await test('llm', other)).ok).toBe(false)
    expect(lastRequest.url).toBeUndefined()
    expect((await getAIConfig(payload, 'llm'))?.baseUrl).toBe(baseUrl)
  })

  it('tests LLM, embedding and OCR connections', async () => {
    const values = { provider: 'custom', model: 'm', baseUrl, apiKey: KEY }
    // The saved key is used when the form still holds the masked one
    expect(await test('llm', { ...values, apiKey: MASKED })).toMatchObject({ ok: true })
    expect(lastRequest.auth).toBe(`Bearer ${KEY}`)

    expect(await test('embedding', { ...values, dimensions: 768 })).toMatchObject({ ok: true })
    expect(lastRequest.body.dimensions).toBe(768)
    const mismatch = await test('embedding', { ...values, dimensions: 1536 })
    expect(mismatch.ok).toBe(false)
    expect(mismatch.message).toContain('768')

    expect(await test('ocr', values)).toMatchObject({ ok: true })
  })

  it('reports provider errors without leaking the key', async () => {
    const result = await test('llm', {
      provider: 'custom',
      model: 'm',
      baseUrl,
      apiKey: 'wrong-secret-key',
    })
    expect(result.ok).toBe(false)
    expect(result.message).toContain('401')
    expect(result.message).not.toContain('wrong-secret-key')
  })

  it('is only available to admins', async () => {
    expect((await test('llm', {}, 'user')).status).toBe(403)
    expect((await test('llm', {}, null)).status).toBe(403)
    await expect(
      payload.findGlobal({
        slug: 'ai-settings',
        overrideAccess: false,
        user: { id: 0, role: 'user', collection: 'users' } as any,
      }),
    ).rejects.toThrow()
  })

  it('clears the key when the field is emptied, and leaves OCR off by default', async () => {
    await save({ llm: { provider: 'gemini', model: 'm', apiKey: '' } })
    expect((await readStoredSettings(payload)).llm?.apiKey).toBeNull()
    expect(await getAIConfig(payload, 'llm')).toBeNull()
    expect(await getAIConfig(payload, 'ocr')).toBeNull()
  })
})
