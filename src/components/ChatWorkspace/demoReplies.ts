/**
 * Demo answer generator ported from the DocuMind prototype.
 * Real retrieval + LLM generation is planned for a later iteration; replies are
 * written in the TextLite format and "[p. N]" tokens become clickable citations.
 */

export type Citation = { page: number; score: string; text: string }

export const citationsDB: Record<number, Citation> = {
  4: {
    page: 4,
    score: '0.93',
    text: 'This PGDIT project proposes a low-cost Chat-with-PDF web application based on Retrieval-Augmented Generation (RAG). Users upload PDFs, which are split into page-tagged chunks, converted to embeddings and stored in PostgreSQL with the pgvector extension. When a user asks a question, the most relevant passages are retrieved and sent to a Large Language Model (LLM) that answers only from those passages and cites the source document and page number.',
  },
  5: {
    page: 5,
    score: '0.91',
    text: 'Objectives: (1) Design a PDF-ingestion pipeline that validates uploads, stores files privately on local disk, extracts text page by page and splits it into chunks that retain page numbers. (2) Implement semantic retrieval using embeddings stored and searched in PostgreSQL with pgvector. (3) Integrate an LLM through a provider adapter (Qwen 2.5 via Ollama, Gemini API or Hugging Face) with a grounded prompt.',
  },
  10: {
    page: 10,
    score: '0.89',
    text: 'With a 768-dimension embedding model at 4 bytes per value, each vector = 3,072 bytes. Vector storage ≈ 19.7 MB; with an HNSW index in pgvector (1.5× overhead) ≈ 30 MB — easily handled by a single PostgreSQL instance. Latency budget per query: under 0.1 s of retrieval overhead; the remainder of the 5 s target is LLM generation.',
  },
  11: {
    page: 11,
    score: '0.92',
    text: 'Because the AI model is the component most likely to change, it is accessed through a single internal interface (e.g. generateAnswer()). Supported providers: Qwen 2.5 + Ollama (local inference, zero API bill), Gemini API (fastest MVP testing), and Hugging Face Inference (multiple hosted models).',
  },
  14: {
    page: 14,
    score: '0.94',
    text: "Privacy Design: Store uploaded files outside the public web directory using generated file IDs. Serve a file only after checking the authenticated user's access rights. Do not send entire PDFs to an external LLM; send only the retrieved passages needed to answer the question.",
  },
  16: {
    page: 16,
    score: '0.95',
    text: 'Table 6. Budget Summary (BDT): AI API usage contingency: 1,500 | VPS hosting (optional, 2 months): 2,400 | Domain name (1 year): 1,500 | Internet / data: 1,000 | Report printing, binding & poster: 2,500 | Miscellaneous (≈10%): 900 | Total Estimated Cost: 9,800 BDT.',
  },
}

export type DemoReply = { content: string; pages: number[]; isFallback: boolean }

export function generateDemoReply(query: string, docName: string): DemoReply {
  const q = query.toLowerCase()

  if (q.includes('summarize') || q.includes('summary')) {
    return {
      content: [
        `**Structured Summary of ${docName}**`,
        '',
        '- **Goal:** Build a low-cost, privacy-focused Chat-with-PDF web app using Retrieval-Augmented Generation (RAG) that answers strictly from uploaded documents with page citations [p. 4].',
        '- **Core Pipeline:** PDFs are chunked (500–800 tokens), embedded, and stored inside a single PostgreSQL database using the `pgvector` HNSW index [p. 10].',
        '- **Replaceable AI Layer:** A single provider adapter supports Qwen 2.5 (local via Ollama), Gemini API, and Hugging Face Inference [p. 11].',
        '- **Privacy & Cost:** Files stay on local disk outside the public folder; estimated total budget is **9,800 BDT** over a 6-week plan [p. 14] [p. 16].',
      ].join('\n'),
      pages: [4, 10, 11, 14, 16],
      isFallback: false,
    }
  }

  if (q.includes('objective') || q.includes('goal')) {
    return {
      content: [
        'The project defines the following key objectives [p. 5]:',
        '',
        '1. Design a PDF-ingestion pipeline that validates uploads, stores files privately on local disk, and retains page numbers.',
        '2. Implement semantic retrieval using embeddings stored in PostgreSQL with `pgvector`.',
        '3. Integrate a replaceable LLM provider adapter with a grounded prompt that refuses unsupported questions.',
        '4. Build a responsive Next.js interface for login, PDF management, chat history, and clickable page citations.',
      ].join('\n'),
      pages: [5],
      isFallback: false,
    }
  }

  if (q.includes('architecture') || q.includes('provider') || q.includes('pgvector')) {
    return {
      content: [
        'The system keeps architecture simple with a single **Next.js (React + TypeScript)** application and one **PostgreSQL + pgvector** database for both metadata and vector embeddings [p. 4] [p. 10].',
        '',
        'All LLM calls pass through a replaceable internal adapter (`generateAnswer()`), allowing instant switching between **Qwen 2.5 (Ollama)**, **Gemini API**, and **Hugging Face Inference** without changing retrieval logic [p. 11].',
      ].join('\n'),
      pages: [4, 10, 11],
      isFallback: false,
    }
  }

  if (q.includes('budget') || q.includes('cost') || q.includes('price')) {
    return {
      content: [
        'Because the system relies on open-source software, existing hardware, and local disk storage, the total estimated project cost is **9,800 BDT** (under 10,000 BDT) [p. 16]:',
        '',
        '- Report printing, binding & poster: **2,500 BDT**',
        '- Optional VPS hosting (2 months): **2,400 BDT**',
        '- AI API contingency & domain: **3,000 BDT**',
        '- Internet / data & miscellaneous (≈10%): **1,900 BDT**',
      ].join('\n'),
      pages: [16],
      isFallback: false,
    }
  }

  if (q.includes('privacy') || q.includes('security') || q.includes('storage')) {
    return {
      content:
        "Uploaded files are stored outside the public web directory under generated IDs, and a file is served only after checking the authenticated user's access rights. Only the retrieved passages — never the entire PDF — are sent to an external LLM [p. 14].",
      pages: [14],
      isFallback: false,
    }
  }

  // Evidence fallback (FR7)
  return {
    content: [
      '**Answer not found in the uploaded documents.**',
      '',
      `I searched the top-5 chunks in PostgreSQL/pgvector for *"${query.replace(/[*`[\]]/g, '')}"*, but the retrieved passages did not contain sufficient evidence. To prevent hallucination, I cannot invent an answer.`,
    ].join('\n'),
    pages: [],
    isFallback: true,
  }
}
