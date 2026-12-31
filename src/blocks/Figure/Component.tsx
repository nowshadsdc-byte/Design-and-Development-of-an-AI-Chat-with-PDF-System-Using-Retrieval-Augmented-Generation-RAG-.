import React from 'react'

import type { FigureBlock as Props } from '@/payload-types'
import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'

/* ---------- small building blocks for the diagrams ---------- */

const Box: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div
    className={cn(
      'rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-center text-xs font-medium text-slate-700 shadow-sm',
      className,
    )}
  >
    {children}
  </div>
)

const Diamond: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex justify-center py-1">
    <div className="rounded-xl border-2 border-dashed border-violet-300 bg-violet-50 px-4 py-2 text-center text-xs font-semibold text-violet-800">
      ◇ {children}
    </div>
  </div>
)

const Down: React.FC<{ label?: string }> = ({ label }) => (
  <div className="flex flex-col items-center text-slate-400 text-[10px] leading-none py-1">
    <span className="h-3 w-px bg-slate-300" />
    {label && <span className="font-semibold text-slate-500 py-0.5">{label}</span>}
    <span>▼</span>
  </div>
)

/* ---------- Figure 1: flowchart ---------- */
const Flowchart = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5">
      <p className="text-center text-xs font-bold uppercase tracking-wider text-amber-700 mb-3">
        Phase A: PDF Ingestion — once per upload
      </p>
      <Box className="rounded-full max-w-[8rem] mx-auto">Start</Box>
      <Down />
      <Box>User uploads PDF</Box>
      <Down />
      <Diamond>Valid type and size?</Diamond>
      <div className="grid grid-cols-3 gap-2 items-start mt-1">
        <div>
          <Down label="No" />
          <Box className="border-rose-200 bg-rose-50 text-rose-700">Show error</Box>
        </div>
        <div className="col-span-2">
          <Down label="Yes" />
          <Box>Save to private local storage with generated ID</Box>
          <Down />
          <Box>Extract text page by page, keep page numbers</Box>
          <Down />
          <Box>Split into chunks (500–800 tokens + overlap)</Box>
          <Down />
          <Box>Generate embeddings</Box>
          <Down />
          <Box className="border-emerald-200 bg-emerald-50 text-emerald-800">
            🛢 Store chunk, page no. and vector in pgvector
          </Box>
        </div>
      </div>
    </div>

    <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5">
      <p className="text-center text-xs font-bold uppercase tracking-wider text-indigo-700 mb-3">
        Phase B: Question Answering
      </p>
      <Box>User asks a question</Box>
      <Down />
      <Box>Embed question</Box>
      <Down />
      <Box>pgvector similarity search: top-k chunks</Box>
      <Down />
      <Diamond>Enough evidence?</Diamond>
      <div className="grid grid-cols-2 gap-3 mt-1">
        <div>
          <Down label="Yes" />
          <Box>Build grounded prompt: question + chunks + chat context</Box>
          <Down />
          <Box>LLM via provider adapter — Qwen 2.5 / Gemini / HF</Box>
          <Down />
          <Box className="border-emerald-200 bg-emerald-50 text-emerald-800">
            Show answer with clickable document and page citations
          </Box>
        </div>
        <div>
          <Down label="No" />
          <Box className="border-amber-200 bg-amber-50 text-amber-800">
            Reply: answer not found in the documents
          </Box>
        </div>
      </div>
      <Down />
      <Diamond>Another question? (Yes → ask again)</Diamond>
      <Down label="No" />
      <Box className="rounded-full max-w-[8rem] mx-auto">End</Box>
    </div>
  </div>
)

/* ---------- Figure 2: simplified architecture ---------- */
const Architecture = () => (
  <div className="max-w-3xl mx-auto">
    <p className="text-center font-display font-bold text-slate-900 mb-5">Simplified Chat-with-PDF RAG Architecture</p>
    <div className="rounded-xl border-2 border-blue-300 bg-blue-50 p-3 text-center">
      <p className="text-sm font-bold text-slate-900">Next.js + React + TypeScript</p>
      <p className="text-[11px] text-slate-500">Chat UI • Login • PDF upload • Conversation history</p>
    </div>
    <Down label="API calls" />
    <div className="rounded-xl border-2 border-slate-300 bg-slate-50 p-3 text-center">
      <p className="text-sm font-bold text-slate-900">Next.js Server / RAG Engine</p>
      <p className="text-[11px] text-slate-500">Parse • Chunk • Embed • Retrieve • Build grounded prompt</p>
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div>
        <Down label="Read/write" />
        <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50 p-3 text-center">
          <p className="text-sm font-bold text-slate-900">PostgreSQL + pgvector</p>
          <p className="text-[11px] text-slate-500">Users • Documents metadata • Chunks • Embeddings • Chats</p>
        </div>
      </div>
      <div>
        <Down label="Save/read files" />
        <div className="rounded-xl border-2 border-orange-300 bg-orange-50 p-3 text-center">
          <p className="text-sm font-bold text-slate-900">Local file storage</p>
          <p className="text-[11px] text-slate-500">Original PDF files on a persistent server disk/volume</p>
        </div>
      </div>
    </div>
    <Down label="Retrieved context + question" />
    <div className="rounded-xl border-2 border-violet-300 bg-violet-50 p-3 text-center">
      <p className="text-sm font-bold text-slate-900">AI Provider Adapter</p>
      <p className="text-[11px] text-slate-500">Local Qwen 2.5 via Ollama • Gemini API • Hugging Face</p>
    </div>
    <Down />
    <p className="text-center text-xs italic text-slate-500">
      Answer returned to the chat with document name and page citations
    </p>
  </div>
)

/* ---------- Figure 3: layered block diagram ---------- */
const layers = [
  {
    name: 'Presentation',
    tone: 'bg-blue-50 border-blue-200',
    modules: ['PDF Upload & Document List', 'Source / Citation Viewer', 'Chat Interface'],
  },
  {
    name: 'Application (Next.js)',
    tone: 'bg-emerald-50 border-emerald-200',
    modules: ['Upload & Ingestion Route', 'Auth & Access Control', 'Chat / RAG Route ⇄ AI Provider Adapter'],
  },
  {
    name: 'Processing',
    tone: 'bg-amber-50 border-amber-200',
    modules: ['PDF Text Extractor → Text Chunker', 'Embedding Model', 'Vector Similarity Search (top-k)'],
  },
  {
    name: 'Data',
    tone: 'bg-violet-50 border-violet-200',
    modules: ['Local File Storage (PDFs)', 'PostgreSQL (users, docs, chats)', 'pgvector (chunks + embeddings)'],
  },
]

const Layered = () => (
  <div className="space-y-2 max-w-4xl mx-auto">
    {layers.map((layer, i) => (
      <React.Fragment key={layer.name}>
        <div className={cn('rounded-xl border p-3 sm:p-4 flex flex-col sm:flex-row gap-3 sm:items-center', layer.tone)}>
          <div className="sm:w-36 shrink-0 font-display text-sm font-bold text-slate-800">{layer.name}</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
            {layer.modules.map((m) => (
              <div key={m} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-center text-xs font-medium text-slate-700 shadow-sm">
                {m}
              </div>
            ))}
          </div>
        </div>
        {i < layers.length - 1 && <div className="text-center text-slate-400 text-xs">▲▼</div>}
      </React.Fragment>
    ))}
    <p className="text-center text-[11px] italic text-slate-500 pt-2">
      AI Provider Adapter: Qwen 2.5 (Ollama) • Gemini API • Hugging Face — prompt + context → grounded answer
    </p>
  </div>
)

/* ---------- Figure 4: Gantt chart ---------- */
const tasks: { name: string; start: number; span: number; light?: boolean }[] = [
  { name: 'Project setup, database, authentication, dashboard', start: 1, span: 1 },
  { name: 'PDF upload, local storage, text extraction', start: 2, span: 1 },
  { name: 'Chunking, embeddings, pgvector search', start: 3, span: 1 },
  { name: 'LLM integration, grounded prompt, citations', start: 4, span: 1 },
  { name: 'Document management, chat history, access control', start: 5, span: 1 },
  { name: 'Testing, evaluation, Docker deployment, docs', start: 6, span: 1 },
  { name: 'Proposal & final report writing', start: 1, span: 6, light: true },
]

const Gantt = () => (
  <div className="overflow-x-auto">
    <div className="min-w-[640px]">
      <div className="grid grid-cols-[minmax(0,2.2fr)_repeat(6,minmax(0,1fr))] gap-y-2 text-xs">
        <div />
        {[1, 2, 3, 4, 5, 6].map((w) => (
          <div key={w} className="text-center font-semibold text-slate-500 pb-1 border-b border-slate-200">
            Week {w}
          </div>
        ))}
        {tasks.map((t) => (
          <React.Fragment key={t.name}>
            <div className="pr-3 text-right text-slate-600 self-center">{t.name}</div>
            <div className="col-span-6 grid grid-cols-6 relative">
              {[1, 2, 3, 4, 5, 6].map((w) => (
                <div key={w} className="h-7 border-l border-dashed border-slate-200" />
              ))}
              <div
                className={cn(
                  'absolute top-1 h-5 rounded-sm border',
                  t.light ? 'bg-indigo-200 border-indigo-300' : 'bg-indigo-600 border-indigo-700',
                )}
                style={{
                  left: `${((t.start - 1) / 6) * 100}%`,
                  width: `${(t.span / 6) * 100}%`,
                }}
              />
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  </div>
)

const diagrams: Record<string, React.FC> = {
  flowchart: Flowchart,
  architecture: Architecture,
  layered: Layered,
  gantt: Gantt,
}

export const FigureBlock: React.FC<Props> = ({ anchor, background, diagram, image, caption }) => {
  const Diagram = diagram && diagram !== 'none' ? diagrams[diagram] : null

  return (
    <section
      id={anchor || undefined}
      className={cn('py-10 sm:py-12 border-b border-slate-200/80 scroll-mt-20', background === 'slate' ? 'bg-slate-50' : 'bg-white')}
    >
      <figure className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
          {Diagram ? (
            <Diagram />
          ) : image && typeof image === 'object' ? (
            <Media resource={image} imgClassName="w-full h-auto rounded-lg" />
          ) : (
            <p className="text-center text-sm text-slate-400 py-10">No figure selected</p>
          )}
        </div>
        {caption && (
          <figcaption className="mt-3 text-center text-sm italic text-slate-500">{caption}</figcaption>
        )}
      </figure>
    </section>
  )
}
