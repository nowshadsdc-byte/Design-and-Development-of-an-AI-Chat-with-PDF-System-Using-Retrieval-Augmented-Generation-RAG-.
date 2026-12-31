import type { RequiredDataFromCollectionSlug } from 'payload'

/** Home page — content copied from rag_pdf_intelligence_iit_ju_pgdit_project.html */
export const ragHome: RequiredDataFromCollectionSlug<'pages'> = {
  slug: 'home',
  _status: 'published',
  title: 'Home',
  hero: { type: 'none' },
  meta: {
    title: 'Intelligent Chat-with-PDF System (RAG) | IIT-JU PGDIT Project',
    description:
      'Upload your PDFs, ask natural-language questions, and receive accurate, grounded answers with clickable page citations.',
  },
  layout: [
    {
      blockType: 'ragHero',
      badge:
        'Post Graduate Diploma in Information Technology (PGDIT) • Institute of Information Technology, Jahangirnagar University (IIT-JU) • Batch 28, Fall 2025',
      titleBefore: 'Design and Development of an Intelligent',
      titleHighlight: 'Chat-with-PDF System',
      titleAfter: 'using Retrieval-Augmented Generation (RAG)',
      description:
        'Upload your PDFs, ask natural-language questions, and receive accurate, grounded answers with clickable page citations—completely eliminating AI hallucinations.',
      primaryCta: { label: 'Get Started / Login', url: '/login' },
      secondaryCta: { label: 'Explore Architecture', url: '#how-it-works' },
      preview: {
        show: true,
        fileLabel: 'research_proposal.pdf • 20 pages indexed',
        statusLabel: 'RAG Grounded',
        question:
          'How does the system store and search document embeddings without paying for a separate vector database?',
        answer:
          'The application uses a single **PostgreSQL database with the pgvector extension** to store both relational metadata and embedding vectors alongside an HNSW index for fast top-k similarity search.',
        sources: [
          { label: 'Proposal.pdf — Page 4', color: 'indigo' },
          { label: 'Proposal.pdf — Page 10', color: 'teal' },
        ],
      },
    },
    {
      blockType: 'metricsBar',
      items: [
        { value: '≤ 5s', label: 'Median Response Time', color: 'indigo' },
        { value: '≥ 90%', label: 'Citation Accuracy', color: 'emerald' },
        { value: '6-Week', label: 'Iterative Development Plan', color: 'sky' },
        { value: '< 10,000 BDT', label: 'Estimated Total Cost', color: 'amber' },
      ],
    },
    {
      blockType: 'teamSection',
      anchor: 'team',
      background: 'white',
      eyebrow: 'Project Team & Supervision',
      heading: 'Meet the Researchers',
      subheading: 'Institute of Information Technology (IIT-JU), Jahangirnagar University',
      members: [
        {
          initials: 'SSN',
          name: 'Sirajul Salekin Nowshad',
          badge: 'Submitted By',
          variant: 'indigo',
          details: [
            { label: 'Student ID', value: '25320' },
            { label: 'Batch', value: '28' },
            { label: 'Session', value: 'Fall 2025 • PGDIT', fullWidth: true },
          ],
        },
        {
          initials: 'JB',
          name: 'Joyanta Biswas',
          badge: 'Submitted By',
          variant: 'teal',
          details: [
            { label: 'Student ID', value: '25317' },
            { label: 'Batch', value: '28' },
            { label: 'Session', value: 'Fall 2025 • PGDIT', fullWidth: true },
          ],
        },
        {
          initials: 'FT',
          name: 'Fahima Tabassum',
          badge: 'Supervised By',
          variant: 'supervisor',
          details: [
            { label: 'Designation', value: 'Professor' },
            { label: 'Department / Institute', value: 'IIT, Jahangirnagar University' },
          ],
        },
      ],
    },
    {
      blockType: 'problemSolution',
      anchor: 'summary',
      eyebrow: 'Executive Summary',
      heading: 'Why Grounded Retrieval-Augmented Generation Matters',
      problem: {
        title: 'The Problem',
        intro:
          'Students, researchers, and professionals spend considerable time searching long PDF documents such as lecture notes, research papers, manuals, and policy files.',
        bullets: [
          { text: '**Keyword search** misses paraphrased concepts and contextual meaning.' },
          {
            text: '**General-purpose chatbots** rely on frozen training data and hallucinate confident, unsupported answers.',
          },
          { text: '**Private documents** cannot be safely pasted into public AI services in full.' },
        ],
      },
      solution: {
        title: 'Our RAG Solution',
        intro:
          'A low-cost, modular Chat-with-PDF web application built with Retrieval-Augmented Generation (RAG). PDFs are split into page-tagged chunks, embedded, and stored in **PostgreSQL with pgvector**.',
        bullets: [
          { text: 'Retrieves only the most relevant passages for every user query.' },
          {
            text: 'Sends passages to a **replaceable LLM** (Qwen 2.5 via Ollama, Gemini API, or Hugging Face) that answers *only* from those passages.',
          },
          {
            text: 'Provides **clickable page citations**—or clearly states when evidence is missing instead of inventing an answer.',
          },
        ],
      },
    },
    {
      blockType: 'pipelinePhases',
      anchor: 'how-it-works',
      eyebrow: 'System Architecture & Explanation',
      heading: 'Two-Phase RAG Pipeline',
      description:
        'Designed for simplicity, modularity, and privacy: documents are indexed once during Phase A and queried in real time during Phase B.',
      phases: [
        {
          label: 'Phase A',
          title: 'PDF Ingestion',
          tag: 'One-time per upload',
          color: 'amber',
          steps: [
            {
              title: 'Upload & Validation',
              description:
                'File type and size are verified; the PDF is saved privately on local disk with a generated ID outside the public directory.',
            },
            {
              title: 'Page-by-Page Text Extraction',
              description:
                'Text is extracted sequentially from text-based PDFs while preserving exact source page numbers for future citations.',
            },
            {
              title: 'Chunking & Embedding Generation',
              description:
                'Text is split into ~500–800 token chunks with overlap to retain context, then converted into semantic vector embeddings.',
            },
            {
              title: 'Vector Storage in PostgreSQL + pgvector',
              description:
                'Chunks, document IDs, page numbers, and vectors are indexed using an HNSW index inside a single PostgreSQL instance.',
            },
          ],
        },
        {
          label: 'Phase B',
          title: 'Question Answering',
          tag: 'Real-time chat',
          color: 'indigo',
          steps: [
            {
              title: 'Question Embedding & Similarity Search',
              description:
                "The user's question is embedded and matched against pgvector to retrieve the top-k most relevant document chunks.",
            },
            {
              title: 'Grounded Prompt Assembly',
              description:
                'Combines the question, retrieved passages, recent chat context, and strict instructions to answer only from supplied text.',
            },
            {
              title: 'LLM Generation via Provider Adapter',
              description:
                'Invokes the active AI model (Qwen 2.5, Gemini, or Hugging Face) through a single replaceable interface (`generateAnswer()`).',
            },
            {
              title: 'Verified Citations & Safe Fallback',
              description:
                'Displays clickable document and page-number citations—or responds clearly that the answer was not found when evidence is missing.',
            },
          ],
        },
      ],
    },
    {
      blockType: 'techStack',
      anchor: 'tech-stack',
      eyebrow: 'Technology Stack',
      heading: 'Modern, Open-Source & Modular Architecture',
      items: [
        {
          title: 'Next.js + React + TypeScript',
          description: 'Unified full-stack codebase for responsive UI, authentication, and server-side RAG routes.',
        },
        {
          title: 'Tailwind CSS + shadcn/ui',
          description: 'Clean, accessible, mobile-friendly components tailored for academic reading and chat workflows.',
        },
        {
          title: 'PostgreSQL + pgvector',
          description: 'Single database storing users, documents, chat history, chunks, and HNSW vector embeddings.',
        },
        {
          title: 'Prisma / Drizzle ORM',
          description: 'Type-safe database queries, migrations, and clean relational schema management.',
        },
        {
          title: 'Local Persistent Storage',
          description: 'Stores original PDFs privately on disk using generated IDs with zero cloud object-storage fees.',
        },
        {
          title: 'Docker Compose',
          description: 'Reproducible containerized deployment with persistent volumes and optional Nginx reverse proxy.',
        },
      ],
      providers: {
        show: true,
        eyebrow: 'Replaceable AI Provider Adapter',
        heading: 'Switch LLMs Without Rewriting Retrieval or UI',
        description: 'Choose between local privacy or hosted speed through a single internal interface.',
        items: [
          {
            name: 'Qwen 2.5 (Ollama)',
            badge: 'Local',
            variant: 'default',
            description:
              '100% local inference with zero per-request API cost. Keeps sensitive documents completely on your own infrastructure.',
            tradeoff: 'Trade-off: Requires sufficient RAM/CPU or GPU.',
          },
          {
            name: 'Gemini API',
            badge: 'Recommended MVP',
            variant: 'highlight',
            description:
              'Fastest path to testing and live demos without hosting heavy models locally. Generous context limits for RAG prompts.',
            tradeoff: 'Trade-off: Requires internet; only retrieved chunks are sent.',
          },
          {
            name: 'Hugging Face',
            badge: 'Hosted',
            variant: 'amber',
            description: 'Access a broad ecosystem of open-source hosted models through a unified inference provider API.',
            tradeoff: 'Trade-off: Free-tier limits and model availability vary.',
          },
        ],
      },
    },
  ],
}
