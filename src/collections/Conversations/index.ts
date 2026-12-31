import type { CollectionConfig } from 'payload'

import { ownerOrAdmin } from '../../access/ownerOrAdmin'
import { isAdminField } from '../../access/isAdmin'
import { answerQuestion } from '../../rag/answer'
import { toPublicError } from '../../rag/endpoint'
import { RagError } from '../../rag/errors'

const MAX_QUESTION = 2000

export const Conversations: CollectionConfig = {
  slug: 'conversations',
  access: {
    create: ({ req: { user } }) => Boolean(user),
    read: ownerOrAdmin,
    update: ownerOrAdmin,
    delete: ownerOrAdmin,
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'owner', 'document', 'updatedAt'],
    group: 'Chat Workspace',
  },
  fields: [
    { name: 'title', type: 'text', required: true, defaultValue: 'New Chat Session' },
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      index: true,
      access: { update: isAdminField },
      admin: { position: 'sidebar' },
    },
    {
      name: 'document',
      type: 'relationship',
      relationTo: 'pdf-documents',
      admin: { position: 'sidebar' },
    },
    {
      name: 'messages',
      type: 'array',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'role',
          type: 'select',
          required: true,
          options: [
            { label: 'User', value: 'user' },
            { label: 'Assistant', value: 'assistant' },
          ],
        },
        { name: 'content', type: 'textarea', required: true },
        { name: 'pages', type: 'json', admin: { description: 'Cited page numbers' } },
        {
          name: 'sources',
          type: 'json',
          admin: { description: 'Passages behind the citations: page, score and text' },
        },
        { name: 'provider', type: 'text' },
        { name: 'isFallback', type: 'checkbox', defaultValue: false },
      ],
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        if (operation === 'create' && req.user && (!data.owner || req.user.role !== 'admin')) {
          return { ...data, owner: req.user.id }
        }
        return data
      },
    ],
  },
  endpoints: [
    {
      // POST /api/conversations/:id/ask { question }: answers from the linked PDF and saves both
      path: '/:id/ask',
      method: 'post',
      handler: async (req) => {
        const { payload, user } = req
        if (!user) throw new RagError('Please log in first.', 401)

        const body = await req.json?.().catch(() => null)
        const question = typeof body?.question === 'string' ? body.question.trim() : ''
        if (!question) throw new RagError('Please enter a question.')
        if (question.length > MAX_QUESTION) {
          throw new RagError(`Questions can have up to ${MAX_QUESTION} characters.`)
        }

        const access = { depth: 0, overrideAccess: false, user } as const
        const id = Number(req.routeParams?.id)
        const conversation = await payload.findByID({ collection: 'conversations', id, ...access })
        if (!conversation.document) throw new RagError('This conversation has no PDF.')
        // The link alone proves nothing: the user must be allowed to read the PDF as well
        const document = await payload.findByID({
          collection: 'pdf-documents',
          id: conversation.document as number,
          ...access,
        })

        const history = conversation.messages ?? []
        try {
          const answer = await answerQuestion(payload, document.id, question, history)
          // Answering takes a while: another tab may have added messages since
          const latest = await payload.findByID({ collection: 'conversations', id, ...access })
          const updated = await payload.update({
            collection: 'conversations',
            id,
            data: {
              messages: [
                ...(latest.messages ?? []),
                { role: 'user', content: question },
                { role: 'assistant', ...answer },
              ],
            },
            ...access,
          })
          return Response.json({ message: updated.messages?.at(-1) })
        } catch (error) {
          throw toPublicError(error, req)
        }
      },
    },
  ],
  timestamps: true,
}
