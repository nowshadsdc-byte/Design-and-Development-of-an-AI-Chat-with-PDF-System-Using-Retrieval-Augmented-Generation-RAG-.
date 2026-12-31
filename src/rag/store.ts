import { type PostgresAdapter, sql } from '@payloadcms/db-postgres'
import { asc, cosineDistance, count, eq, inArray } from '@payloadcms/db-postgres/drizzle'
import type { Payload } from 'payload'

import type { Chunk } from './chunk'
import { pdfChunks } from './schema'

const INSERT_BATCH = 200

export type Passage = Chunk & { id: number; score: number | null }

const drizzle = (payload: Payload) => (payload.db as unknown as PostgresAdapter).drizzle

/** Replaces all passages of a document in one step; readers see either the old or the new set */
export const replaceChunks = async (
  payload: Payload,
  documentId: number,
  chunks: Chunk[],
  embeddings: number[][],
  embeddingModel: string,
): Promise<void> => {
  await drizzle(payload).transaction(async (tx) => {
    // Lets a second indexing run of the same document wait for this one. Also makes sure
    // that no passages are stored for a document deleted in the meantime.
    const locked = await tx.execute(
      sql`select id from pdf_documents where id = ${documentId} for update`,
    )
    if (!locked.rows.length) throw new Error('The document no longer exists')

    await tx.delete(pdfChunks).where(eq(pdfChunks.documentId, documentId))
    const rows = chunks.map((chunk, i) => ({
      documentId,
      chunkIndex: i,
      page: chunk.page,
      content: chunk.content,
      embedding: embeddings[i],
      embeddingModel,
    }))
    for (let i = 0; i < rows.length; i += INSERT_BATCH) {
      await tx.insert(pdfChunks).values(rows.slice(i, i + INSERT_BATCH))
    }
  })
}

export const deleteChunks = async (payload: Payload, documentId: number): Promise<void> => {
  await drizzle(payload).delete(pdfChunks).where(eq(pdfChunks.documentId, documentId))
}

/** For each indexed document, the embedding model it was indexed with */
export const getIndexedModels = async (
  payload: Payload,
  documentIds: number[],
): Promise<Map<number, string>> => {
  if (!documentIds.length) return new Map()
  const rows = await drizzle(payload)
    .selectDistinct({ id: pdfChunks.documentId, model: pdfChunks.embeddingModel })
    .from(pdfChunks)
    .where(inArray(pdfChunks.documentId, documentIds))
  return new Map(rows.map((row) => [row.id, row.model]))
}

/** The passages of one document closest in meaning to the question */
export const searchChunks = async (
  payload: Payload,
  documentId: number,
  embedding: number[],
  limit: number,
): Promise<Passage[]> => {
  const distance = cosineDistance(pdfChunks.embedding, embedding)
  const rows = await drizzle(payload)
    .select({
      id: pdfChunks.id,
      page: pdfChunks.page,
      content: pdfChunks.content,
      distance: sql<number>`${distance}`,
    })
    .from(pdfChunks)
    .where(eq(pdfChunks.documentId, documentId))
    .orderBy(distance)
    .limit(limit)
  return rows.map(({ distance: d, ...row }) => ({ ...row, score: 1 - Number(d) }))
}

/** Passages spread evenly over the whole document, in reading order (for summaries) */
export const sampleChunks = async (
  payload: Payload,
  documentId: number,
  limit: number,
): Promise<Passage[]> => {
  const [{ total }] = await drizzle(payload)
    .select({ total: count() })
    .from(pdfChunks)
    .where(eq(pdfChunks.documentId, documentId))
  if (!total) return []

  const amount = Math.min(limit, total)
  const indexes = Array.from({ length: amount }, (_, i) => Math.floor((i * total) / amount))
  const rows = await drizzle(payload)
    .select({ id: pdfChunks.id, page: pdfChunks.page, content: pdfChunks.content })
    .from(pdfChunks)
    .where(
      sql`${eq(pdfChunks.documentId, documentId)} and ${inArray(pdfChunks.chunkIndex, indexes)}`,
    )
    .orderBy(asc(pdfChunks.chunkIndex))
  return rows.map((row) => ({ ...row, score: null }))
}
