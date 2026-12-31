import type { PostgresAdapter } from '@payloadcms/db-postgres'
import {
  customType,
  index,
  integer,
  pgTable,
  serial,
  text,
  unique,
} from '@payloadcms/db-postgres/drizzle/pg-core'

type SchemaHook = NonNullable<PostgresAdapter['afterSchemaInit']>[number]

/** pgvector column without a fixed size, because the embedding model is configurable */
const vector = customType<{ data: number[]; driverData: string }>({
  dataType: () => 'vector',
  toDriver: (value) => JSON.stringify(value),
  fromDriver: (value) => JSON.parse(value),
})

/**
 * Text passages of the uploaded PDFs with their embeddings.
 *
 * There is no HNSW index on purpose: a search only ever covers the passages of one document
 * (found through the document index), where an exact scan is fast and never misses a match.
 */
export const pdfChunks = pgTable(
  'pdf_chunks',
  {
    id: serial('id').primaryKey(),
    documentId: integer('document_id').notNull(),
    chunkIndex: integer('chunk_index').notNull(),
    page: integer('page').notNull(),
    content: text('content').notNull(),
    embedding: vector('embedding').notNull(),
    /** Provider, model and size: only vectors with the same value can be compared */
    embeddingModel: text('embedding_model').notNull(),
  },
  (table) => [
    unique('pdf_chunks_document_chunk_unique').on(table.documentId, table.chunkIndex),
    index('pdf_chunks_document_idx').on(table.documentId),
  ],
)

/** Registers the table with Payload, so that schema push and migrations include it */
export const addPdfChunks: SchemaHook = ({ schema }) => ({
  ...schema,
  tables: { ...schema.tables, pdf_chunks: pdfChunks },
})
