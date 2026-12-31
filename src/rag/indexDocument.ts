import { readFile } from 'fs/promises'
import path from 'path'
import type { Payload } from 'payload'

import { getAIConfig } from '@/ai/config'
import type { PdfDocument } from '@/payload-types'

import { chunkPages } from './chunk'
import { embeddingModelId, embedPassages } from './embeddings'
import { RagError } from './errors'
import { extractPages } from './extract'
import { replaceChunks } from './store'

const setStatus = (payload: Payload, id: number, data: Partial<PdfDocument>) =>
  payload.update({ collection: 'pdf-documents', id, data, depth: 0 })

/** PDF -> text per page -> passages -> embeddings -> pgvector. Safe to run again at any time. */
export const indexDocument = async (payload: Payload, doc: PdfDocument): Promise<PdfDocument> => {
  const embedding = await getAIConfig(payload, 'embedding')
  if (!embedding) {
    throw new RagError(
      'No embedding model is set up. An administrator can add one in AI API Settings.',
      503,
    )
  }

  await setStatus(payload, doc.id, { status: 'processing' })
  try {
    const { upload } = payload.collections['pdf-documents'].config
    const data = await readFile(
      path.join(upload.staticDir!, path.basename(doc.filename || '')),
    ).catch(() => {
      throw new RagError('The PDF file is missing on the server. Please upload it again.', 404)
    })

    const pages = await extractPages(new Uint8Array(data), await getAIConfig(payload, 'ocr'))
    const chunks = chunkPages(pages)
    const title = (doc.filename || 'none').replace(/\.pdf$/i, '')
    const vectors = await embedPassages(
      embedding,
      title,
      chunks.map((chunk) => chunk.content),
    )
    await replaceChunks(payload, doc.id, chunks, vectors, embeddingModelId(embedding))

    return await setStatus(payload, doc.id, {
      status: 'indexed',
      pages: pages.length,
      chunks: chunks.length,
    })
  } catch (error) {
    await setStatus(payload, doc.id, { status: 'failed' }).catch(() => {
      // the document was deleted while it was being indexed
    })
    throw error
  }
}
