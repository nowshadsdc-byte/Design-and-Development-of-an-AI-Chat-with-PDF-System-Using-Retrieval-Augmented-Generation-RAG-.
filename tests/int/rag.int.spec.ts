// @vitest-environment node
import { createServer, type Server } from 'http'
import type { AddressInfo } from 'net'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { Conversations } from '@/collections/Conversations'
import { PdfDocuments } from '@/collections/PdfDocuments'
import type { PdfDocument, User } from '@/payload-types'
import config from '@/payload.config'
import { chunkPages } from '@/rag/chunk'
import { getIndexedModels } from '@/rag/store'

import { makePdf } from '../helpers/makePdf'

const WORDS = ['budget', 'dhaka', 'privacy', 'river']
const PAGES = [
  'The total budget of the project is 9800 taka.',
  'The office of the team is located in Dhaka.',
  'Privacy matters: files are stored outside the public folder.',
]

let payload: Payload
let server: Server
let baseUrl: string
let alice: User
let bob: User
/** What the fake language model does with a chat request */
let reply: (body: any) => string = () => 'ok'
let lastChat: any
let failWith: number | null = null
/** Like Gemini Embedding 2: a list of inputs gives one merged vector */
let mergeInputs = false

const vectorFor = (text: string) => [
  ...WORDS.map((word) => (text.toLowerCase().includes(word) ? 1 : 0)),
  0.1,
]

const call = async (
  collection: typeof Conversations,
  id: number,
  user: User | null,
  body?: object,
) => {
  const endpoint = (collection.endpoints || [])[0]
  return (
    await endpoint.handler({
      payload,
      user,
      routeParams: { id: String(id) },
      json: async () => body,
    } as any)
  ).json()
}
const index = (id: number, user: User | null) => call(PdfDocuments, id, user)
const ask = (id: number, user: User | null, question: string) =>
  call(Conversations, id, user, { question })

const upload = (pages: string[], owner: User): Promise<PdfDocument> => {
  const data = makePdf(pages)
  return payload.create({
    collection: 'pdf-documents',
    data: { owner: owner.id },
    file: { data, mimetype: 'application/pdf', name: 'rag-test.pdf', size: data.length },
  })
}

const startConversation = (document: number, owner: User) =>
  payload.create({
    collection: 'conversations',
    data: { title: 'Test', document, owner: owner.id, messages: [] },
  })

describe('RAG pipeline', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })

    server = createServer((req, res) => {
      let raw = ''
      req.on('data', (chunk) => (raw += chunk))
      req.on('end', () => {
        const body = JSON.parse(raw)
        res.setHeader('Content-Type', 'application/json')
        if (failWith) {
          res.statusCode = failWith
          return res.end(JSON.stringify({ error: { message: 'secret account detail' } }))
        }
        if (req.url === '/v1/embeddings') {
          const inputs: string[] = [body.input].flat()
          const vectors = mergeInputs ? [vectorFor(inputs.join(' '))] : inputs.map(vectorFor)
          return res.end(
            JSON.stringify({ data: vectors.map((embedding, i) => ({ index: i, embedding })) }),
          )
        }
        const isImage = Array.isArray(body.messages[0].content)
        if (!isImage) lastChat = body
        const content = isImage ? 'Scanned page about the river.' : reply(body)
        res.end(JSON.stringify({ choices: [{ message: { content } }] }))
      })
    })
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}/v1`

    const connection = { provider: 'custom', model: 'fake', baseUrl } as const
    await payload.updateGlobal({
      slug: 'ai-settings',
      data: {
        llm: connection,
        embedding: { ...connection, dimensions: 5 },
        ocr: { ...connection, enabled: false },
      },
    })

    const createUser = (name: string) =>
      payload.create({
        collection: 'users',
        data: { name, email: `${name}-${Date.now()}@example.com`, password: 'test-password' },
      })
    // The very first account becomes an administrator, so it is not used here
    await createUser('first')
    alice = { ...(await createUser('alice')), role: 'user' }
    bob = { ...(await createUser('bob')), role: 'user' }
  })

  afterAll(async () => {
    const everything = { id: { exists: true } }
    await payload.delete({ collection: 'pdf-documents', where: everything })
    await payload.delete({ collection: 'conversations', where: everything })
    await payload.delete({ collection: 'users', where: everything })
    await new Promise((resolve) => server.close(resolve))
  })

  it('splits long pages with overlap and keeps page numbers', () => {
    const sentences = Array.from({ length: 80 }, (_, i) => `Sentence number ${i} is right here.`)
    const chunks = chunkPages(['Short page.', '', sentences.join(' ')])
    expect(chunks[0]).toEqual({ page: 1, content: 'Short page.' })
    expect(chunks.length).toBeGreaterThan(2)
    expect(chunks.slice(1).every((chunk) => chunk.page === 3)).toBe(true)
    expect(chunks.every((chunk) => chunk.content.length <= 1800)).toBe(true)
    for (const sentence of sentences) {
      expect(chunks.some((chunk) => chunk.content.includes(sentence))).toBe(true)
    }
    // Text without any place to split must not loop forever
    expect(chunkPages(['x'.repeat(5000)]).length).toBeGreaterThan(2)
  })

  it('indexes a PDF, answers from the right page and saves the conversation', async () => {
    const doc = await upload(PAGES, alice)
    expect(doc.status).toBe('processing')
    const indexed = await index(doc.id, alice)
    expect(indexed.doc).toMatchObject({ status: 'indexed', pages: 3, chunks: 3 })

    const conversation = await startConversation(doc.id, alice)
    // Page 99 does not exist, and grouped citations have to be split
    reply = () => 'It is 9800 taka [p. 1, 2]. Also [p. 99].'
    const { message } = await ask(conversation.id, alice, 'What is the budget?')
    expect(message.content).toBe('It is 9800 taka [p. 1] [p. 2]. Also .')
    expect(message.pages).toEqual([1, 2])
    expect(message.sources[0]).toMatchObject({ page: 1, text: PAGES[0] })
    expect(message.sources[0].score).toBeGreaterThan(0.9)
    // The best passage comes first in the prompt
    expect(lastChat.messages.at(-1).content).toMatch(/^<passage page="1">/)

    reply = () => '[NOT_FOUND] The document does not say.'
    const second = await ask(conversation.id, alice, 'Who won the match?')
    expect(second.message).toMatchObject({
      content: 'The document does not say.',
      isFallback: true,
      pages: [],
    })
    // system + 2 earlier messages + question
    expect(lastChat.messages).toHaveLength(4)

    const saved = await payload.findByID({ collection: 'conversations', id: conversation.id })
    expect(saved.messages?.map((m) => m.role)).toEqual(['user', 'assistant', 'user', 'assistant'])
  })

  it('uses the whole document in reading order for summaries', async () => {
    const doc = await upload(PAGES, alice)
    await index(doc.id, alice)
    const conversation = await startConversation(doc.id, alice)
    reply = () => 'Summary [p. 1] [p. 3]'
    await ask(conversation.id, alice, 'Summarize this PDF')
    const prompt = lastChat.messages.at(-1).content
    expect([...prompt.matchAll(/page="(\d)"/g)].map((m) => m[1])).toEqual(['1', '2', '3'])
  })

  it('works with models that merge a list of inputs into one vector', async () => {
    mergeInputs = true
    try {
      const doc = await upload(PAGES, alice)
      expect((await index(doc.id, alice)).doc.chunks).toBe(3)
      const conversation = await startConversation(doc.id, alice)
      reply = () => 'Dhaka [p. 2]'
      const { message } = await ask(conversation.id, alice, 'Is it in Dhaka?')
      expect(message.sources[0].text).toBe(PAGES[1])
    } finally {
      mergeInputs = false
    }
  })

  it('keeps documents private to their owner', async () => {
    const doc = await upload(PAGES, alice)
    await expect(index(doc.id, bob)).rejects.toThrow()
    await expect(index(doc.id, null)).rejects.toThrow()
    await index(doc.id, alice)

    // Bob links Alice's document to his own conversation
    const conversation = await startConversation(doc.id, bob)
    lastChat = null
    await expect(ask(conversation.id, bob, 'What is the budget?')).rejects.toThrow()
    expect(lastChat).toBeNull()
  })

  it('replaces passages when indexing again, also twice at once, and removes them with the PDF', async () => {
    const doc = await upload(PAGES, alice)
    await Promise.all([index(doc.id, alice), index(doc.id, alice)])
    const again = await index(doc.id, alice)
    expect(again.doc.chunks).toBe(3)
    expect((await getIndexedModels(payload, [doc.id])).get(doc.id)).toBe('custom/fake/5')

    await payload.delete({ collection: 'pdf-documents', id: doc.id })
    expect((await getIndexedModels(payload, [doc.id])).size).toBe(0)
  })

  it('asks for a new index after the embedding model changed', async () => {
    const doc = await upload(PAGES, alice)
    await index(doc.id, alice)
    const conversation = await startConversation(doc.id, alice)
    const embedding = { provider: 'custom', model: 'fake', baseUrl, dimensions: 5 } as const
    await payload.updateGlobal({
      slug: 'ai-settings',
      data: { embedding: { ...embedding, model: 'other' } },
    })
    await expect(ask(conversation.id, alice, 'What is the budget?')).rejects.toThrow('indexed')
    await payload.updateGlobal({ slug: 'ai-settings', data: { embedding } })
  })

  it('reads scanned PDFs only when OCR is enabled', async () => {
    const doc = await upload(['', ''], alice)
    await expect(index(doc.id, alice)).rejects.toThrow('scanned')
    expect((await payload.findByID({ collection: 'pdf-documents', id: doc.id })).status).toBe(
      'failed',
    )

    const ocr = { provider: 'custom', model: 'fake', baseUrl } as const
    await payload.updateGlobal({ slug: 'ai-settings', data: { ocr: { ...ocr, enabled: true } } })
    expect((await index(doc.id, alice)).doc).toMatchObject({ status: 'indexed', chunks: 2 })
    await payload.updateGlobal({ slug: 'ai-settings', data: { ocr: { ...ocr, enabled: false } } })
  })

  it('hides provider details from normal users and saves nothing on failure', async () => {
    const doc = await upload(PAGES, alice)
    await index(doc.id, alice)
    const conversation = await startConversation(doc.id, alice)
    failWith = 401
    try {
      await expect(ask(conversation.id, alice, 'Budget?')).rejects.toThrow(
        'not available right now',
      )
      await expect(ask(conversation.id, { ...alice, role: 'admin' }, 'Budget?')).rejects.toThrow(
        'secret account detail',
      )
    } finally {
      failWith = null
    }
    const saved = await payload.findByID({ collection: 'conversations', id: conversation.id })
    expect(saved.messages).toHaveLength(0)
  })
})
