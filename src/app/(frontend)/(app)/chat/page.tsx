import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import React from 'react'

import {
  ChatWorkspace,
  type WorkspaceConversation,
  type WorkspaceDocument,
  type WorkspaceSource,
} from '@/components/ChatWorkspace'
import { getAIConfig } from '@/ai/config'
import { embeddingModelId } from '@/rag/embeddings'
import { getIndexedModels } from '@/rag/store'
import { getCurrentUser } from '@/utilities/getCurrentUser'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Chat Workspace' }

export default async function ChatPage() {
  const { payload, user } = await getCurrentUser()
  if (!user) redirect('/login?redirect=/chat')

  // Only the user's own documents & conversations (even for admins)
  const [docs, convs] = await Promise.all([
    payload.find({
      collection: 'pdf-documents',
      where: { owner: { equals: user.id } },
      overrideAccess: false,
      user,
      sort: '-createdAt',
      limit: 200,
      depth: 0,
    }),
    payload.find({
      collection: 'conversations',
      where: { owner: { equals: user.id } },
      overrideAccess: false,
      user,
      sort: '-updatedAt',
      limit: 200,
      depth: 0,
    }),
  ])

  const [llm, embedding, indexedModels] = await Promise.all([
    getAIConfig(payload, 'llm'),
    getAIConfig(payload, 'embedding'),
    getIndexedModels(
      payload,
      docs.docs.map((d) => d.id),
    ),
  ])
  const currentModel = embedding && embeddingModelId(embedding)

  // "Indexed" only counts when passages exist that match the current embedding model
  const statusOf = (doc: (typeof docs.docs)[number]) => {
    if (doc.status !== 'indexed') return doc.status || 'processing'
    const model = indexedModels.get(doc.id)
    return model && (!currentModel || model === currentModel) ? 'indexed' : 'outdated'
  }

  const documents: WorkspaceDocument[] = docs.docs.map((d) => ({
    id: d.id,
    filename: d.filename || 'document.pdf',
    filesize: d.filesize || 0,
    pages: d.pages || 0,
    chunks: d.chunks || 0,
    status: statusOf(d),
    url: d.url,
  }))

  const conversations: WorkspaceConversation[] = convs.docs.map((c) => ({
    id: c.id,
    title: c.title,
    document: typeof c.document === 'object' && c.document ? c.document.id : c.document,
    messages: (c.messages || []).map((m) => ({
      role: m.role,
      content: m.content,
      pages: Array.isArray(m.pages) ? (m.pages as number[]) : [],
      sources: Array.isArray(m.sources) ? (m.sources as WorkspaceSource[]) : [],
      provider: m.provider,
      isFallback: m.isFallback,
    })),
  }))

  return (
    <ChatWorkspace
      aiReady={Boolean(llm && embedding)}
      initialConversations={conversations}
      initialDocuments={documents}
      model={llm?.model ?? null}
    />
  )
}
