'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  BookOpenCheck,
  Bot,
  Cpu,
  ExternalLink,
  FileText,
  FileUp,
  Info,
  Layers,
  MessageSquare,
  PanelLeft,
  PanelRight,
  Plus,
  Quote,
  RefreshCw,
  Send,
  Sparkles,
  Target,
  Trash2,
  Upload,
  X,
  Zap,
} from 'lucide-react'

import { TextLite } from '@/components/TextLite'
import { cn } from '@/utilities/ui'

/* ---------- types ---------- */

export type WorkspaceDocument = {
  id: number | string
  filename: string
  filesize: number
  pages: number
  chunks: number
  status: string
  url?: string | null
}

/** A passage that was given to the language model for an answer */
export type WorkspaceSource = { page: number; score: number | null; text: string }

export type WorkspaceMessage = {
  role: 'user' | 'assistant'
  content: string
  pages?: number[]
  sources?: WorkspaceSource[]
  provider?: string | null
  isFallback?: boolean | null
}

export type WorkspaceConversation = {
  id: number | string
  title: string
  document?: number | string | null
  messages: WorkspaceMessage[]
}

type Props = {
  initialDocuments: WorkspaceDocument[]
  initialConversations: WorkspaceConversation[]
  /** Language model from AI API Settings, null when none is set up */
  model: string | null
  aiReady: boolean
}

type TypingState = { statusText: string } | null

const MAX_UPLOAD = 25 * 1024 * 1024

const STARTERS = [
  { icon: FileText, text: 'Summarize this PDF' },
  { icon: Target, text: 'What are the main objectives?' },
  { icon: Layers, text: 'What are the key findings or conclusions?' },
  { icon: BookOpenCheck, text: 'Which important terms are defined?' },
]

const STATUS: Record<string, { label: string; badge: string; dot: string }> = {
  indexed: { label: 'Indexed', badge: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  processing: { label: 'Not indexed yet', badge: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
  outdated: { label: 'Needs indexing', badge: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
  failed: { label: 'Indexing failed', badge: 'bg-rose-50 text-rose-700', dot: 'bg-rose-500' },
}

const formatSize = (bytes: number) => {
  const kb = Math.max(1, Math.round(bytes / 1024))
  return kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`
}

const errorMessage = async (res: Response, fallback: string) => {
  const data = await res.json().catch(() => null)
  return data?.errors?.[0]?.message || fallback
}

/* ---------- component ---------- */

export const ChatWorkspace: React.FC<Props> = ({
  initialDocuments,
  initialConversations,
  model,
  aiReady,
}) => {
  const [documents, setDocuments] = useState<WorkspaceDocument[]>(initialDocuments)
  const [conversations, setConversations] = useState<WorkspaceConversation[]>(initialConversations)
  const [activeDocId, setActiveDocId] = useState<WorkspaceDocument['id'] | null>(
    initialConversations[0]?.document ?? initialDocuments[0]?.id ?? null,
  )
  const [activeConvId, setActiveConvId] = useState<WorkspaceConversation['id'] | null>(
    initialConversations[0]?.id ?? null,
  )
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState<TypingState>(null)
  const [busy, setBusy] = useState(false)
  const [leftOpen, setLeftOpen] = useState(false)
  const [rightOpen, setRightOpen] = useState(false) // mobile drawer
  const [rightHidden, setRightHidden] = useState(false) // desktop collapse
  const [citation, setCitation] = useState<{ page: number; sources: WorkspaceSource[] } | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [ingestion, setIngestion] = useState<{ label: string; name: string; docId?: WorkspaceDocument['id'] } | null>(
    null,
  )
  const [toast, setToast] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const chatRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const activeDoc = documents.find((d) => d.id === activeDocId) || null
  const activeConv = conversations.find((c) => c.id === activeConvId) || null
  const messages = useMemo(() => activeConv?.messages ?? [], [activeConv])

  /* ----- effects ----- */

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages.length, typing])

  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current)
  }, [])

  /* ----- helpers ----- */

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), Math.max(3000, msg.length * 70))
  }, [])

  const isDesktop = () => typeof window !== 'undefined' && window.innerWidth >= 1280

  const toggleRight = (forceOpen = false) => {
    if (isDesktop()) {
      setRightHidden((h) => (forceOpen ? false : !h))
    } else {
      setRightOpen((o) => (forceOpen ? true : !o))
    }
  }

  const openCitation = (page: number, message: WorkspaceMessage) => {
    setCitation({ page, sources: (message.sources ?? []).filter((source) => source.page === page) })
    toggleRight(true)
  }

  /* ----- documents ----- */

  const selectDocument = (id: WorkspaceDocument['id']) => {
    setActiveDocId(id)
    setCitation(null)
    if (window.innerWidth < 1024) setLeftOpen(false)
    // jump to the latest conversation for this document (or an empty chat)
    const conv = conversations.find((c) => c.document === id)
    setActiveConvId(conv ? conv.id : null)
    showToast('Switched active document context')
  }

  const deleteDocument = async (id: WorkspaceDocument['id']) => {
    const doc = documents.find((d) => d.id === id)
    if (!doc || !window.confirm(`Delete "${doc.filename}" and its conversations?`)) return
    const res = await fetch(`/api/pdf-documents/${id}`, { method: 'DELETE', credentials: 'include' })
    if (!res.ok) {
      showToast(await errorMessage(res, 'Could not delete the document'))
      return
    }
    const remaining = documents.filter((d) => d.id !== id)
    const remainingConvs = conversations.filter((c) => c.document !== id)
    setDocuments(remaining)
    setConversations(remainingConvs)
    if (activeDocId === id) setActiveDocId(remaining[0]?.id ?? null)
    if (activeConv && activeConv.document === id) setActiveConvId(null)
    showToast('Document and its pgvector embeddings removed')
  }

  /** Extracts and embeds the PDF on the server. Throws with a readable message. */
  const indexDocument = async (doc: WorkspaceDocument) => {
    setIngestion({ label: 'Extracting text and creating embeddings...', name: doc.filename, docId: doc.id })
    const patch = (changes: Partial<WorkspaceDocument>) =>
      setDocuments((prev) => prev.map((d) => (d.id === doc.id ? { ...d, ...changes } : d)))
    try {
      const res = await fetch(`/api/pdf-documents/${doc.id}/index`, {
        method: 'POST',
        credentials: 'include',
      })
      if (!res.ok) throw new Error(await errorMessage(res, 'The PDF could not be indexed'))
      const { doc: indexed } = await res.json()
      patch({ status: 'indexed', pages: indexed.pages ?? 0, chunks: indexed.chunks ?? 0 })
      showToast(`Indexed "${doc.filename}" (${indexed.pages} pages, ${indexed.chunks} passages)`)
    } catch (err) {
      patch({ status: 'failed' })
      throw err
    } finally {
      setIngestion(null)
    }
  }

  const reindex = (doc: WorkspaceDocument) =>
    indexDocument(doc).catch((err) =>
      showToast(err instanceof Error ? err.message : 'The PDF could not be indexed'),
    )

  const processUpload = async (file: File) => {
    if (ingestion) {
      showToast('Please wait until the current PDF is indexed.')
      return
    }
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      showToast('Please upload a valid .pdf file.')
      return
    }
    if (file.size > MAX_UPLOAD) {
      showToast('File is larger than 25 MB.')
      return
    }

    const form = new FormData()
    form.append('file', file)
    setIngestion({ label: 'Uploading...', name: file.name })

    try {
      const res = await fetch('/api/pdf-documents', { method: 'POST', credentials: 'include', body: form })
      if (!res.ok) throw new Error(await errorMessage(res, 'Upload failed'))
      const { doc } = await res.json()
      const newDoc: WorkspaceDocument = {
        id: doc.id,
        filename: doc.filename,
        filesize: doc.filesize,
        pages: doc.pages ?? 0,
        chunks: 0,
        status: 'processing',
        url: doc.url,
      }
      setDocuments((prev) => [newDoc, ...prev])
      setActiveDocId(newDoc.id)
      setActiveConvId(null)
      setCitation(null)
      await indexDocument(newDoc)
    } catch (err) {
      setIngestion(null)
      showToast(err instanceof Error ? err.message : 'Upload failed. Please check your connection.')
    }
  }

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0]
    if (file) void processUpload(file)
  }

  /* ----- conversations ----- */

  const selectConversation = (id: WorkspaceConversation['id']) => {
    setActiveConvId(id)
    setCitation(null)
    const conv = conversations.find((c) => c.id === id)
    if (conv?.document && documents.some((d) => d.id === conv.document)) setActiveDocId(conv.document)
    if (window.innerWidth < 1024) setLeftOpen(false)
    showToast('Loaded conversation history')
  }

  const startNewConversation = () => {
    setActiveConvId(null)
    setCitation(null)
    setInput('')
    textareaRef.current?.focus()
  }

  const deleteConversation = async (id: WorkspaceConversation['id']) => {
    const res = await fetch(`/api/conversations/${id}`, { method: 'DELETE', credentials: 'include' })
    if (!res.ok) {
      showToast(await errorMessage(res, 'Could not delete the conversation'))
      return
    }
    setConversations((prev) => prev.filter((c) => c.id !== id))
    if (activeConvId === id) setActiveConvId(null)
    showToast('Conversation deleted')
  }

  /* ----- messaging ----- */

  const sendMessage = async (raw?: string) => {
    const text = (raw ?? input).trim()
    if (!text || busy) return
    if (!activeDoc) {
      showToast('Upload or select a PDF first.')
      return
    }
    if (ingestion) {
      showToast('Please wait until the PDF is indexed.')
      return
    }

    setInput('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
    setBusy(true)
    let pending: { id: WorkspaceConversation['id']; before: WorkspaceMessage[] } | null = null

    try {
      if (activeDoc.status !== 'indexed') await indexDocument(activeDoc)

      // Create the conversation on the first question
      let conv = activeConv
      if (!conv || conv.document !== activeDoc.id) {
        const title = text.length > 48 ? `${text.slice(0, 45)}...` : text
        const res = await fetch('/api/conversations', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, document: activeDoc.id, messages: [] }),
        })
        if (!res.ok) throw new Error(await errorMessage(res, 'Could not start a conversation'))
        const { doc } = await res.json()
        conv = { id: doc.id, title: doc.title, document: activeDoc.id, messages: [] }
        setConversations((prev) => [conv!, ...prev])
        setActiveConvId(conv.id)
      }

      const convId = conv.id
      const before = conv.messages
      pending = { id: convId, before }
      const setMessages = (next: WorkspaceMessage[]) =>
        setConversations((prev) => {
          const current = prev.find((c) => c.id === convId)
          // most recent conversation first
          return current
            ? [{ ...current, messages: next }, ...prev.filter((c) => c.id !== convId)]
            : prev
        })

      const withUser: WorkspaceMessage[] = [...before, { role: 'user', content: text }]
      setMessages(withUser)
      setTyping({ statusText: 'Searching the PDF and writing an answer...' })

      const res = await fetch(`/api/conversations/${convId}/ask`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text }),
      })
      if (!res.ok) throw new Error(await errorMessage(res, 'The question could not be answered'))
      const { message } = await res.json()
      setMessages([...withUser, message])
    } catch (err) {
      // Nothing was saved: take the question out of the chat and put it back in the input
      if (pending) {
        const { id, before } = pending
        setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, messages: before } : c)))
      }
      setInput((current) => current || text)
      showToast(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setTyping(null)
      setBusy(false)
    }
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void sendMessage()
    }
  }

  const autoResize = (el: HTMLTextAreaElement) => {
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`
  }

  const citeButton = (message: WorkspaceMessage) => (page: number, key: React.Key) => (
    <button
      key={key}
      type="button"
      onClick={() => openCitation(page, message)}
      className="inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[11px] font-semibold align-baseline transition-colors"
    >
      [p. {page}]
    </button>
  )

  /* ---------- render ---------- */

  return (
    <div className="flex-1 min-h-0 flex overflow-hidden relative bg-slate-50 text-slate-900">
      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-medium shadow-xl flex items-center gap-2 max-w-[90vw] border border-slate-700"
        >
          <Info className="w-4 h-4 text-indigo-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Mobile backdrop: left */}
      {leftOpen && (
        <div onClick={() => setLeftOpen(false)} className="fixed inset-0 bg-slate-900/40 z-20 lg:hidden" />
      )}

      {/* ===== LEFT SIDEBAR: documents & history ===== */}
      <aside
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-30 w-72 sm:w-80 bg-white border-r border-slate-200 flex flex-col transform lg:translate-x-0 transition-transform duration-200 ease-in-out shrink-0',
          leftOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="p-4 border-b border-slate-100 space-y-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => {
              handleFiles(e.target.files)
              e.target.value = ''
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={Boolean(ingestion)}
            className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold shadow-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>Upload PDF</span>
          </button>

          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragOver(false)
              handleFiles(e.dataTransfer.files)
            }}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              'border-2 border-dashed rounded-xl p-3 text-center transition-colors cursor-pointer',
              dragOver
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-slate-200 hover:border-indigo-400 bg-slate-50/70 hover:bg-indigo-50/40',
            )}
          >
            <FileUp className="w-5 h-5 text-slate-400 mx-auto mb-1" />
            <p className="text-xs font-medium text-slate-600">Drag &amp; drop a PDF here</p>
            <p className="text-[10px] text-slate-400 mt-0.5">PDF • Max 25 MB</p>
          </div>

          {ingestion && (
            <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3 space-y-2">
              <p role="status" className="text-[11px] font-semibold text-indigo-800">
                {ingestion.label}
              </p>
              <div className="w-full h-1.5 bg-indigo-100 rounded-full overflow-hidden">
                <div className="h-full w-full bg-indigo-600 rounded-full animate-pulse" />
              </div>
              <p className="text-[10px] text-indigo-600 truncate">{ingestion.name}</p>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto thin-scroll p-3 space-y-5">
          {/* Documents */}
          <div>
            <div className="px-2 mb-2 flex items-center justify-between">
              <h2 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Uploaded Documents</h2>
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                {documents.length}
              </span>
            </div>
            <div className="space-y-1.5">
              {documents.length === 0 && (
                <p className="px-2 text-xs text-slate-400">No PDFs yet. Upload one to begin.</p>
              )}
              {documents.map((doc) => {
                const isActive = doc.id === activeDocId
                const status = STATUS[doc.status] ?? STATUS.processing
                const isIndexing = ingestion?.docId === doc.id
                return (
                  <div
                    key={doc.id}
                    onClick={() => selectDocument(doc.id)}
                    className={cn(
                      'group flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-all',
                      isActive
                        ? 'bg-indigo-50/80 border-indigo-200 shadow-sm'
                        : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-200',
                    )}
                  >
                    <div
                      className={cn(
                        'w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5',
                        isActive ? 'bg-indigo-600 text-white' : 'bg-rose-50 text-rose-600',
                      )}
                    >
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-slate-900 truncate" title={doc.filename}>
                        {doc.filename}
                      </div>
                      <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-500">
                        <span>{doc.pages} pages</span>
                        <span>•</span>
                        <span>{formatSize(doc.filesize)}</span>
                      </div>
                      <div className="mt-1.5">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold',
                            status.badge,
                          )}
                        >
                          <span className={cn('w-1.5 h-1.5 rounded-full', status.dot)} />
                          {isIndexing ? 'Indexing...' : status.label}
                        </span>
                        {doc.status !== 'indexed' && !isIndexing && (
                          <button
                            type="button"
                            disabled={Boolean(ingestion) || busy}
                            onClick={(e) => {
                              e.stopPropagation()
                              void reindex(doc)
                            }}
                            className="ml-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-600 hover:text-indigo-800 disabled:opacity-50"
                          >
                            <RefreshCw className="w-3 h-3" /> Index now
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      {doc.url && (
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          title="Open PDF"
                          className="lg:opacity-0 group-hover:opacity-100 p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          void deleteDocument(doc.id)
                        }}
                        title="Delete document"
                        className="lg:opacity-0 group-hover:opacity-100 p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Conversations */}
          <div>
            <div className="px-2 mb-2 flex items-center justify-between">
              <h2 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Recent Conversations</h2>
              <button
                type="button"
                onClick={startNewConversation}
                className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5"
              >
                <Plus className="w-3 h-3" /> New
              </button>
            </div>
            <div className="space-y-1">
              {conversations.length === 0 && (
                <p className="px-2 text-xs text-slate-400">Your chats will appear here.</p>
              )}
              {conversations.map((c) => {
                const isActive = c.id === activeConvId
                return (
                  <div key={c.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => selectConversation(c.id)}
                      className={cn(
                        'w-full flex items-center gap-2 pl-2.5 pr-8 py-2 rounded-lg text-left text-xs font-medium transition-colors',
                        isActive ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600 hover:bg-slate-50',
                      )}
                    >
                      <MessageSquare
                        className={cn('w-3.5 h-3.5 shrink-0', isActive ? 'text-indigo-600' : 'text-slate-400')}
                      />
                      <span className="truncate">{c.title}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteConversation(c.id)}
                      title="Delete conversation"
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 lg:opacity-0 group-hover:opacity-100 p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </aside>

      {/* ===== CENTER: chat ===== */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-50/70 relative">
        <div className="h-14 bg-white border-b border-slate-200 px-3 sm:px-5 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setLeftOpen((o) => !o)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Toggle documents sidebar"
            >
              <PanelLeft className="w-5 h-5" />
            </button>
            <div className="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                {activeDoc ? activeDoc.filename : 'No PDF selected'}
              </h1>
              <p className="text-[11px] text-slate-500 truncate">
                {activeDoc
                  ? `${activeDoc.pages} pages • ${formatSize(activeDoc.filesize)} • ${activeDoc.status === 'indexed' ? `${activeDoc.chunks} passages in pgvector` : 'not indexed'}`
                  : 'Upload a PDF to begin'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {model && (
              <span
                title="Language model from AI API Settings"
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700"
              >
                <Cpu className="w-3.5 h-3.5 text-indigo-600" />
                {model}
              </span>
            )}

            <button
              type="button"
              onClick={() => void sendMessage('Summarize this PDF')}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Summarize PDF</span>
              <span className="sm:hidden">Summarize</span>
            </button>

            <button
              type="button"
              onClick={() => toggleRight()}
              title="Toggle Source Viewer"
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <PanelRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div ref={chatRef} className="flex-1 overflow-y-auto thin-scroll px-4 sm:px-6 py-6 space-y-5">
          {messages.length === 0 && !typing ? (
            <div className="max-w-2xl mx-auto py-8 sm:py-14 text-center">
              <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-600/20">
                <Sparkles className="w-7 h-7" />
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">Ask anything about your PDF</h2>
              <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
                {model && (
                  <>
                    Powered by <span className="font-semibold text-slate-700">{model}</span> &amp; PostgreSQL/pgvector.{' '}
                  </>
                )}
                Every answer cites its exact source page.
              </p>

              {!aiReady && (
                <p className="mt-4 mx-auto max-w-md rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
                  The AI service is not set up yet. An administrator has to connect an LLM and an embedding model in the
                  admin panel under AI API Settings.
                </p>
              )}

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
                {STARTERS.map(({ icon: Icon, text }) => (
                  <button
                    key={text}
                    type="button"
                    onClick={() => void sendMessage(text)}
                    disabled={busy}
                    className="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 text-xs sm:text-sm font-medium text-slate-700 shadow-sm transition-all disabled:opacity-60"
                  >
                    <Icon className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>{text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((m, i) =>
                m.role === 'user' ? (
                  <div key={i} className="max-w-4xl mx-auto flex justify-end">
                    <div className="max-w-lg rounded-2xl rounded-tr-sm bg-indigo-600 text-white px-4 py-3 text-sm shadow-sm leading-relaxed whitespace-pre-wrap break-words">
                      {m.content}
                    </div>
                  </div>
                ) : (
                  <div key={i} className="max-w-4xl mx-auto flex items-start gap-3">
                    <div
                      className={cn(
                        'w-8 h-8 rounded-xl text-white flex items-center justify-center shrink-0 mt-0.5',
                        m.isFallback ? 'bg-amber-500' : 'bg-slate-900',
                      )}
                    >
                      {m.isFallback ? <AlertCircle className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>
                    <div
                      className={cn(
                        'flex-1 min-w-0 rounded-2xl rounded-tl-sm border px-4 py-3.5 text-sm text-slate-700 shadow-sm space-y-2.5 leading-relaxed',
                        m.isFallback ? 'border-amber-200 bg-amber-50/40' : 'bg-white border-slate-200',
                      )}
                    >
                      <TextLite text={m.content} onCite={citeButton(m)} className="text-sm text-slate-700 space-y-2" />
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Cpu className="w-3 h-3" />
                          {m.provider}
                        </span>
                        {m.pages && m.pages.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span>Sources:</span>
                            {m.pages.map((p) => (
                              <button
                                key={p}
                                type="button"
                                onClick={() => openCitation(p, m)}
                                className="px-2 py-0.5 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-semibold transition-colors"
                              >
                                [p. {p}]
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ),
              )}

              {typing && (
                <div className="max-w-4xl mx-auto flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="rounded-2xl rounded-tl-sm bg-white border border-slate-200 px-4 py-3 text-xs text-slate-600 shadow-sm flex items-center gap-2.5">
                    <span className="font-medium">{typing.statusText}</span>
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dot-pulse" />
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dot-pulse" />
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dot-pulse" />
                    </span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Input bar */}
        <div className="bg-white border-t border-slate-200 px-3 sm:px-5 pt-3 pb-3 shrink-0">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-end gap-2 bg-slate-50 border border-slate-300 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100 rounded-2xl p-2 transition-all">
              <button
                type="button"
                onClick={() => void sendMessage('Summarize this PDF')}
                disabled={busy}
                title="Summarize active PDF"
                className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors shrink-0"
              >
                <Sparkles className="w-4 h-4" />
              </button>
              <textarea
                ref={textareaRef}
                rows={1}
                maxLength={2000}
                value={input}
                placeholder="Ask a question about your PDF... (Enter to send, Shift+Enter for new line)"
                onChange={(e) => {
                  setInput(e.target.value)
                  autoResize(e.target)
                }}
                onKeyDown={onKeyDown}
                className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 resize-none focus:outline-none py-1.5 max-h-36"
              />
              <button
                type="button"
                onClick={() => void sendMessage()}
                disabled={busy || !input.trim()}
                className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors shrink-0 disabled:opacity-50"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-slate-400 text-center mt-2">
              Answers are grounded only in your uploaded PDF passages via{' '}
              <span className="font-medium text-slate-500">PostgreSQL/pgvector</span>.
            </p>
          </div>
        </div>
      </main>

      {/* Mobile backdrop: right */}
      {rightOpen && (
        <div onClick={() => setRightOpen(false)} className="fixed inset-0 bg-slate-900/40 z-20 xl:hidden" />
      )}

      {/* ===== RIGHT PANEL: source / citation viewer ===== */}
      <aside
        className={cn(
          'fixed xl:static inset-y-0 right-0 z-30 w-80 sm:w-96 bg-white border-l border-slate-200 flex-col transform xl:translate-x-0 transition-transform duration-200 ease-in-out shrink-0',
          rightOpen ? 'translate-x-0' : 'translate-x-full',
          rightHidden ? 'flex xl:hidden' : 'flex',
        )}
      >
        <div className="h-14 border-b border-slate-200 px-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <BookOpenCheck className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Source &amp; Citation Viewer</h2>
          </div>
          <button
            type="button"
            onClick={() => toggleRight()}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Close Source Viewer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto thin-scroll p-4 space-y-4">
          {citation ? (
            <>
              <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-800 truncate">
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{activeDoc?.filename || 'Document'}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold shrink-0">
                    Page {citation.page}
                  </span>
                </div>
                {activeDoc?.url && (
                  <a
                    href={`${activeDoc.url}#page=${citation.page}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 hover:text-indigo-900 underline underline-offset-2"
                  >
                    <ExternalLink className="w-3 h-3" /> Open this page in the PDF
                  </a>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Source Passages</h3>
                {citation.sources.length === 0 && (
                  <p className="text-xs text-slate-500">No passage was saved for this older answer.</p>
                )}
                {citation.sources.map((source, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/80 text-sm text-slate-800 leading-relaxed shadow-sm space-y-2"
                  >
                    {source.score != null && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-amber-200 text-[11px] font-medium text-slate-600">
                        <Zap className="w-3 h-3 text-emerald-500" />
                        {source.score.toFixed(2)} cosine similarity
                      </span>
                    )}
                    <p className="whitespace-pre-line break-words">{source.text}</p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 py-12 text-slate-400">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mb-3">
                <Quote className="w-6 h-6 text-slate-400" />
              </div>
              <p className="text-sm font-semibold text-slate-600">No citation selected</p>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Click any inline{' '}
                <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-600 font-semibold">[p. X]</span> badge in
                the chat to inspect the exact source passage retrieved from pgvector.
              </p>
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}
