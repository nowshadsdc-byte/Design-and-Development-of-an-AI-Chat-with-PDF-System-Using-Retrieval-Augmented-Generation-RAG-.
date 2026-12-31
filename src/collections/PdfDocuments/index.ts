import { APIError, type CollectionConfig } from 'payload'
import path from 'path'
import { fileURLToPath } from 'url'

import { ownerOrAdmin } from '../../access/ownerOrAdmin'
import { isAdminField } from '../../access/isAdmin'
import { toPublicError } from '../../rag/endpoint'
import { RagError } from '../../rag/errors'
import { indexDocument } from '../../rag/indexDocument'
import { deleteChunks } from '../../rag/store'

/** Rough page count straight from the PDF bytes (no extraction library needed) */
const countPdfPages = (buffer: Buffer): number => {
  const text = buffer.toString('latin1')
  const pageObjects = text.match(/\/Type\s*\/Page(?![a-zA-Z])/g)?.length || 0
  const declared = [...text.matchAll(/\/Type\s*\/Pages\b[^>]*?\/Count\s+(\d+)/g)].map((m) => Number(m[1]))
  const fromTree = declared.length ? Math.max(...declared) : 0
  const pages = Math.max(pageObjects, fromTree)
  // Compressed object streams hide page objects: estimate from size instead
  return pages > 0 ? pages : Math.max(1, Math.round(buffer.length / (60 * 1024)))
}

const MAX_PDF_BYTES = 25 * 1024 * 1024

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

/**
 * Uploaded PDFs. Files are stored privately in /storage/documents (outside /public)
 * and served only through Payload's access-controlled /api/pdf-documents/file route.
 */
export const PdfDocuments: CollectionConfig = {
  slug: 'pdf-documents',
  labels: { singular: 'PDF Document', plural: 'PDF Documents' },
  access: {
    create: ({ req: { user } }) => Boolean(user),
    read: ownerOrAdmin,
    update: ownerOrAdmin,
    delete: ownerOrAdmin,
  },
  admin: {
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'owner', 'status', 'pages', 'createdAt'],
    group: 'Chat Workspace',
  },
  upload: {
    staticDir: path.resolve(dirname, '../../../storage/documents'),
    mimeTypes: ['application/pdf'],
  },
  fields: [
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      index: true,
      access: { update: isAdminField },
      admin: { position: 'sidebar', readOnly: false },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'processing',
      options: [
        { label: 'Processing', value: 'processing' },
        { label: 'Indexed', value: 'indexed' },
        { label: 'Failed', value: 'failed' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'pages', type: 'number', min: 0 },
    { name: 'chunks', type: 'number', min: 0 },
  ],
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        let next = { ...data }

        // Always attach the uploader as owner (admins may assign another owner)
        if (operation === 'create' && req.user && (!data.owner || req.user.role !== 'admin')) {
          next.owner = req.user.id
        }

        // FR2: validate the uploaded bytes really are a PDF, then record page metadata
        if (req.file?.data) {
          const buffer = Buffer.isBuffer(req.file.data) ? req.file.data : Buffer.from(req.file.data)
          if (buffer.length > MAX_PDF_BYTES) {
            throw new APIError('PDF files must be 25 MB or smaller.', 413, null, true)
          }
          if (buffer.subarray(0, 5).toString('latin1') !== '%PDF-') {
            throw new APIError('The uploaded file is not a valid PDF.', 400, null, true)
          }
          // Estimate for display; indexing (see the endpoint below) sets the real numbers
          next = { ...next, pages: countPdfPages(buffer), chunks: 0, status: 'processing' }
        }

        return next
      },
    ],
    // beforeDelete: the DB foreign key nulls `conversations.document` during the delete,
    // so the linked conversations must be found and removed first (FR9)
    beforeDelete: [
      async ({ id, req }) => {
        await req.payload.delete({
          collection: 'conversations',
          where: { document: { equals: id } },
          req,
          overrideAccess: true,
        })
      },
    ],
    afterDelete: [({ id, req }) => deleteChunks(req.payload, Number(id))],
  },
  endpoints: [
    {
      // POST /api/pdf-documents/:id/index: extracts, embeds and stores the passages of a PDF
      path: '/:id/index',
      method: 'post',
      handler: async (req) => {
        if (!req.user) throw new RagError('Please log in first.', 401)
        const doc = await req.payload.findByID({
          collection: 'pdf-documents',
          id: Number(req.routeParams?.id),
          depth: 0,
          overrideAccess: false,
          user: req.user,
        })
        try {
          return Response.json({ doc: await indexDocument(req.payload, doc) })
        } catch (error) {
          throw toPublicError(error, req)
        }
      },
    },
  ],
}
