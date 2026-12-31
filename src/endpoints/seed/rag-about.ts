import type { RequiredDataFromCollectionSlug } from 'payload'

import { figure, section, table } from './helpers'

/**
 * About page — the complete project proposal
 * "Design and Development of an Intelligent Chat-with-PDF System using RAG" (IIT-JU PGDIT).
 */
export const ragAbout: RequiredDataFromCollectionSlug<'pages'> = {
  slug: 'about',
  _status: 'published',
  title: 'About the Project',
  hero: { type: 'none' },
  meta: {
    title: 'About the Project — PGDIT Proposal',
    description:
      'Full project proposal: problem statement, objectives, requirements, methodology, architecture, feasibility, timeline, budget and evaluation of the RAG Chat-with-PDF system.',
  },
  layout: [
    {
      blockType: 'pageHeader',
      badge: 'Jahangirnagar University • Institute of Information Technology (IIT-JU)',
      eyebrow: 'A Proposal for the Project of Post Graduate Diploma in Information Technology (PGDIT)',
      title:
        'Design and Development of an Intelligent Chat-with-PDF System using Retrieval-Augmented Generation (RAG)',
      description: 'Savar, Dhaka-1342, Bangladesh • Batch 28 • Session Fall 2025',
      facts: [
        { label: 'Supervisor', value: 'Prof. Fahima Tabassum' },
        { label: 'Programme', value: 'PGDIT • Batch 28' },
        { label: 'Duration', value: '6 weeks (iterative)' },
        { label: 'Estimated Cost', value: '9,800 BDT' },
      ],
      links: [
        { label: 'Executive Summary', href: '#executive-summary' },
        { label: '1. Introduction', href: '#introduction' },
        { label: '2. Requirements', href: '#requirements' },
        { label: '3. Methodology', href: '#methodology' },
        { label: '4. Architecture', href: '#architecture' },
        { label: '5. Feasibility & Risk', href: '#feasibility' },
        { label: '6. Timeline', href: '#timeline' },
        { label: '7. Cost', href: '#cost' },
        { label: '8. Outcomes', href: '#outcomes' },
        { label: '9. References', href: '#references' },
        { label: '10. CO-PO Mapping', href: '#mapping' },
        { label: '11. Approval', href: '#approval' },
      ],
    },

    /* ---------- Team / cover ---------- */
    {
      blockType: 'teamSection',
      anchor: 'team',
      background: 'white',
      eyebrow: 'Submitted By & Submitted To',
      heading: 'Project Team & Supervision',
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
            { label: 'Session', value: 'Fall 2025', fullWidth: true },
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
            { label: 'Session', value: 'Fall 2025', fullWidth: true },
          ],
        },
        {
          initials: 'FT',
          name: 'Fahima Tabassum',
          badge: 'Submitted To',
          variant: 'supervisor',
          details: [
            { label: 'Designation', value: 'Professor' },
            { label: 'Institute', value: 'IIT, Jahangirnagar University' },
          ],
        },
      ],
    },

    section({
      anchor: 'declaration',
      background: 'slate',
      eyebrow: 'Declaration',
      heading: 'Declaration',
      body: 'I hereby declare that the work presented in this proposal is my original work, and it has not been submitted elsewhere. All sources have been appropriately acknowledged.',
      cards: [
        { title: 'Sirajul Salekin Nowshad', body: 'Signature: ____________________\n\nDate: ____________' },
        { title: 'Joyanta Biswas', body: 'Signature: ____________________\n\nDate: ____________' },
      ],
    }),

    /* ---------- Executive summary ---------- */
    section({
      anchor: 'executive-summary',
      eyebrow: 'Overview',
      heading: 'Executive Summary',
      body: `Students and professionals spend considerable time searching long PDF documents such as lecture notes, research papers, manuals and policy files. Keyword search misses paraphrased content, and general-purpose chatbots answer from their training data, often producing confident but unsupported answers.

This PGDIT project proposes a low-cost **Chat-with-PDF** web application based on **Retrieval-Augmented Generation (RAG)**. Users upload PDFs, which are split into page-tagged chunks, converted to embeddings and stored in **PostgreSQL with the pgvector extension**. When a user asks a question, the most relevant passages are retrieved and sent to a Large Language Model (LLM) that answers only from those passages and cites the source document and page number; if the evidence is missing, the system says so instead of inventing an answer.

The design is deliberately simple, modular and inexpensive: a single **Next.js (React + TypeScript)** application, one PostgreSQL database for both relational and vector data, local disk storage for files, and a replaceable AI provider adapter supporting **Qwen 2.5** locally through Ollama, the **Gemini API**, or **Hugging Face**. The project is developed by Sirajul Salekin Nowshad & Joyanta Biswas over six weeks.`,
    }),

    /* ---------- 1. Introduction ---------- */
    section({
      anchor: 'introduction',
      background: 'slate',
      number: '1.',
      heading: 'Introduction',
      body: `Large Language Models (LLMs) have made conversational access to information practical, but they have two well-known weaknesses: their knowledge is frozen at training time, and they cannot see private or newly published documents. They also tend to hallucinate, generating fluent text that is not supported by any source [1], [9]. Retrieval-Augmented Generation (RAG), introduced by Lewis et al. [1], addresses both problems by retrieving relevant passages from an external knowledge store at query time and supplying them to the model as context. RAG has since become the dominant design pattern for document question-answering, support assistants and research tools [5].

PDF remains the standard format for academic papers, course materials, contracts, technical manuals and official reports. A system that lets users "talk to" their PDFs has direct real-world value: students can revise from lecture notes, engineers can query equipment manuals, and offices can search policy documents in seconds. This project builds such a system as a working prototype for the Post Graduate Diploma in Information Technology (PGDIT), with an emphasis on keeping the first version simple, modular and affordable so that it can be completed, evaluated and extended within the programme.`,
    }),

    section({
      anchor: 'problem-statement',
      number: '1.1',
      heading: 'Problem Statement',
      body: `Given a collection of user-uploaded, text-based PDF documents, design and implement a web application that answers natural-language questions about them such that:

- **(i)** every answer is grounded in, and cites, the source document and page from which it was derived;
- **(ii)** the system clearly states when the documents do not contain enough evidence instead of inventing an answer;
- **(iii)** each user can access only their own documents;
- **(iv)** the system runs on existing hardware with minimal recurring cost; and
- **(v)** the AI model can be changed without rewriting the retrieval logic or the user interface.

The core technical challenges are extracting page-tagged text reliably, choosing a chunk size and embedding model that preserve meaning, retrieving the right passages, and constraining the LLM to remain faithful to them.`,
    }),

    section({
      anchor: 'objectives',
      background: 'slate',
      number: '1.2',
      heading: 'Objectives',
      body: `1. To design a PDF-ingestion pipeline that validates uploads, stores files privately on local disk, extracts text page by page and splits it into chunks that retain page numbers.
2. To implement semantic retrieval using embeddings stored and searched in PostgreSQL with pgvector.
3. To integrate an LLM through a provider adapter (Qwen 2.5 via Ollama, Gemini API or Hugging Face) with a grounded prompt that produces cited answers and refuses unsupported questions.
4. To develop a Next.js web interface for login, PDF upload and management, chat with conversation history, and clickable page citations.
5. To evaluate the system for citation correctness, faithfulness, retrieval quality, latency, privacy and reliability.`,
    }),

    section({
      anchor: 'scope',
      number: '1.3',
      heading: 'Scope and Limitations',
      cards: [
        {
          title: 'Scope (Version 1 / MVP)',
          tone: 'emerald',
          body: `- Login and private document access.
- Upload, list and delete PDF files.
- Text-based PDF extraction with page metadata.
- Chunking and embedding generation.
- Semantic search using PostgreSQL/pgvector.
- Chat with one selected PDF or a small document collection.
- Answers with source document and page citations.
- Conversation history and basic document summaries.
- A simple admin/settings screen to choose the active AI provider.`,
        },
        {
          title: 'Limitations & features deferred to later versions',
          tone: 'amber',
          body: `- OCR for scanned PDFs – to be added once the basic text-PDF workflow is reliable.
- Hybrid BM25 + vector search [8] and cross-encoder re-ranking – to be added only after measuring retrieval quality.
- Complex agent workflows, autonomous tools and multi-agent systems.
- Multiple separate backend services or Kubernetes.
- Advanced analytics and multi-tenant enterprise administration.
- Complex tables, charts and equations inside PDFs are treated as plain text; answer quality is bounded by the chosen LLM.`,
        },
      ],
    }),

    /* ---------- 2. Requirements ---------- */
    section({
      anchor: 'requirements',
      background: 'slate',
      number: '2.1',
      eyebrow: '2. System Requirements',
      heading: 'Functional Requirements',
      columns: '3',
      cards: [
        { label: 'FR1', title: 'Authentication', tone: 'indigo', body: 'Users register and log in; each user sees only their own documents and conversations.' },
        { label: 'FR2', title: 'Document upload', tone: 'indigo', body: 'Users upload PDF files; the server validates file type and size before accepting them.' },
        { label: 'FR3', title: 'Text extraction', tone: 'indigo', body: 'Text is extracted page by page from text-based PDFs and each section keeps its page number.' },
        { label: 'FR4', title: 'Indexing', tone: 'indigo', body: 'Text is split into chunks (≈ 500–800 tokens with small overlap), embedded and stored with document ID and page number.' },
        { label: 'FR5', title: 'Question answering', tone: 'indigo', body: 'Users ask questions in natural language and receive answers generated only from retrieved passages.' },
        { label: 'FR6', title: 'Citations', tone: 'indigo', body: 'Each answer shows clickable document-name and page-number citations.' },
        { label: 'FR7', title: 'Evidence fallback', tone: 'indigo', body: 'When retrieved passages do not support an answer, the system states that the answer could not be found.' },
        { label: 'FR8', title: 'Conversation history', tone: 'indigo', body: 'Chats are saved, and follow-up questions use recent conversation context.' },
        { label: 'FR9', title: 'Document management', tone: 'indigo', body: 'Users can list and delete documents; deleting a document also removes its chunks and embeddings.' },
        { label: 'FR10', title: 'Summaries', tone: 'indigo', body: 'Users can request a basic summary of a selected document.' },
        { label: 'FR11', title: 'Provider settings', tone: 'indigo', body: 'An admin/settings screen selects the active AI provider (Qwen 2.5, Gemini or Hugging Face).' },
      ],
    }),

    section({
      anchor: 'non-functional',
      number: '2.2',
      heading: 'Non-functional Requirements',
      columns: '2',
      cards: [
        { title: 'Performance', tone: 'teal', body: 'Median question-response time ≤ 5 s with a hosted provider on the demo machine; document indexing time recorded and reported.' },
        { title: 'Accuracy', tone: 'teal', body: 'Citations point to the correct page for ≥ 90% of test questions; answers are supported by retrieved passages.' },
        { title: 'Privacy & security', tone: 'teal', body: 'Files stored outside the public web directory under generated IDs; access checked on every request; passwords hashed; only retrieved passages (never whole PDFs) sent to external LLMs.' },
        { title: 'Reliability', tone: 'teal', body: 'Graceful handling of invalid files, empty PDFs, provider failures and interrupted processing.' },
        { title: 'Cost', tone: 'teal', body: 'Open-source software, existing hardware and local storage; quotas and usage alerts set before any paid API is used.' },
        { title: 'Maintainability & portability', tone: 'teal', body: 'Single TypeScript codebase, type-safe ORM, Docker Compose deployment, replaceable AI provider.' },
        { title: 'Usability', tone: 'teal', body: 'Clean, responsive interface built with Tailwind CSS and shadcn/ui, usable on desktop and mobile.' },
      ],
    }),

    section({
      anchor: 'hardware-software',
      background: 'slate',
      number: '2.3',
      heading: 'Hardware and Software Requirements',
      columns: '2',
      cards: [
        {
          title: 'Hardware',
          body: 'Existing development laptop/PC (≥ 16 GB RAM recommended). Running Qwen 2.5 locally requires sufficient RAM/CPU or a GPU; otherwise, a hosted provider is used.',
        },
        {
          title: 'Software',
          body: 'Node.js, Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, PostgreSQL with pgvector, Prisma or Drizzle ORM, a PDF text-extraction library (e.g. pdf-parse), an embedding model, Ollama (Qwen 2.5) / Gemini API / Hugging Face, Docker Compose, Nginx (optional), Git/GitHub.',
        },
      ],
    }),

    /* ---------- 3. Methodology ---------- */
    section({
      anchor: 'methodology',
      number: '3.',
      heading: 'Design Methodology',
      body: `The project follows an **iterative, incremental development model** across six one-week iterations. Each iteration delivers a working increment that is tested before the next is added. The guiding principle is to build the basic workflow first – reliable extraction, relevant retrieval, page citations and private file access – and add advanced features only after the basic workflow is measured and working.

### 3.1 Process Flowchart
Figure 1 shows the two main processes. In **Phase A** (PDF ingestion, performed once per upload) the PDF is validated, saved, extracted page by page, chunked, embedded and stored. In **Phase B** (question answering) the question is embedded, the most relevant chunks are retrieved from pgvector, and the LLM generates a cited answer or reports that the evidence is missing.`,
    }),
    figure('flowchart', 'Figure 1. Flowchart of the PDF ingestion and question-answering processes', {
      anchor: 'figure-1',
    }),

    section({
      anchor: 'process-planning',
      background: 'slate',
      number: '3.2',
      heading: 'Process Planning',
      cards: [
        {
          title: 'A. PDF ingestion (one-time per upload)',
          tone: 'amber',
          body: `- **Step 1:** The user uploads a PDF and the server validates its type and size.
- **Step 2:** The PDF is saved to a private local storage directory using a generated filename.
- **Step 3:** Text is extracted page by page; each text section retains its page number.
- **Step 4:** Text is split into manageable chunks, initially around 500–800 tokens with a small overlap.
- **Step 5:** An embedding model converts each chunk into a vector.
- **Step 6:** The database stores chunk text, document ID, page number and vector embedding.`,
        },
        {
          title: 'B. Question answering',
          tone: 'indigo',
          body: `- **Step 7:** The user asks a question in the chat interface.
- **Step 8:** The application embeds the question and searches pgvector for the most relevant chunks.
- **Step 9:** The application sends the question, chat context when needed, and selected chunks to the chosen LLM.
- **Step 10:** The model is instructed to answer only from the supplied passages and to state when evidence is missing.
- **Step 11:** The UI displays the answer with clickable document/page citations.`,
        },
      ],
    }),

    section({
      anchor: 'design-calculations',
      number: '3.3',
      heading: 'Design Calculations',
      body: `To size storage and verify the context budget, a reference workload of **100 PDFs averaging 50 pages and 500 words per page** is assumed:

- **Total words** = 100 × 50 × 500 = 2.5 million words ≈ 3.33 million tokens (≈ 1.33 tokens per word).
- **Chunk size** = 600 tokens with 80-token overlap, so effective stride = 520 tokens. Number of chunks ≈ 3.33 M / 520 ≈ **6,400 chunks**.
- **Vector storage:** with a 768-dimension embedding model at 4 bytes per value, each vector = 3,072 bytes. Vector storage ≈ 6,400 × 3,072 B ≈ 19.7 MB; with an HNSW index in pgvector [10], [14] (≈ 1.5× overhead) ≈ **30 MB** – easily handled by a single PostgreSQL instance.
- **Context budget:** top-5 chunks × 600 tokens = 3,000 tokens + instructions and recent chat (≈ 1,000 tokens) ≈ **4,000 tokens**, within Qwen 2.5's 32K-token context [11] (Ollama's context setting must be raised to at least 8K) and well within Gemini's limits.
- **Latency budget per query:** question embedding ≈ 30 ms + pgvector search ≈ 20–50 ms + prompt assembly ≈ 10 ms, i.e. **under 0.1 s** of retrieval overhead; the remainder of the 5 s target is LLM generation, which depends on the provider and hardware.`,
    }),

    section({
      anchor: 'tech-stack',
      background: 'slate',
      number: '3.4',
      heading: 'Technology Stack and Selection Criteria',
      body: 'Components were selected for low cost, simplicity (one application and one database), type safety, ability to run locally, and good documentation. Table 1 summarises the stack.',
    }),
    table(
      'Table 1. Recommended technology stack',
      ['Layer', 'Technology', 'Why it is used'],
      [
        ['Web app', 'Next.js + React + TypeScript', 'One codebase for UI and server-side routes; familiar React workflow [15]'],
        ['UI components', 'Tailwind CSS + shadcn/ui', 'Fast, consistent, responsive interface'],
        ['Database', 'PostgreSQL', 'Stores users, documents, chat history, chunks and metadata'],
        ['Vector search', 'pgvector', 'Stores and searches embedding vectors inside PostgreSQL [14]'],
        ['PDF extraction', 'pdf-parse or a maintained PDF text-extraction library', 'Extracts text from text-based PDFs'],
        ['Embeddings', 'A small local embedding model or an embedding API', 'Converts document chunks and questions into vectors [3]'],
        ['LLM', 'Qwen 2.5 via Ollama / Gemini API / Hugging Face', 'Generates answers from retrieved document passages [11]–[13]'],
        ['File storage', 'Local persistent directory', 'Keeps original PDFs on the server without object-storage fees'],
        ['Database access', 'Prisma or Drizzle ORM', 'Type-safe database queries and schema management'],
        ['Deployment', 'Docker Compose + Nginx (optional reverse proxy)', 'Repeatable deployment and persistent services'],
      ],
      { background: 'slate' },
    ),

    section({
      anchor: 'ai-provider',
      number: '3.5',
      heading: 'AI Provider Selection',
      body: 'Because the AI model is the component most likely to change, it is accessed through a single internal interface (e.g. `generateAnswer()`). Table 2 compares the three supported options.',
    }),
    table('Table 2. AI provider comparison', ['Option', 'Advantages', 'Trade-offs'], [
      [
        'Qwen 2.5 + Ollama',
        'Local inference; no per-request model API bill; documents can remain on own infrastructure [11]',
        'Requires sufficient RAM/CPU or GPU; speed and quality depend on model size and hardware',
      ],
      [
        'Gemini API',
        'Fastest way to start testing without hosting a model [12]',
        'Requires internet; quotas and pricing can change; prompts and retrieved text are sent to the provider',
      ],
      [
        'Hugging Face Inference',
        'Access to multiple hosted models through a common ecosystem [13]',
        'Free usage is limited; sustained use may cost money and model availability varies',
      ],
    ]),
    section({
      heading: 'Suggested path',
      body: 'Begin with one provider to finish the MVP. Use **Gemini** if the available quota meets the demo needs; use **Qwen 2.5 through Ollama** if local inference and privacy are priorities and the machine can run it. The provider adapter means switching models does not require rewriting retrieval or the UI.',
    }),

    section({
      anchor: 'key-decisions',
      background: 'slate',
      number: '3.6',
      heading: 'Key Technical Decisions',
      columns: '2',
      cards: [
        { title: 'Keep one application', body: 'Use Next.js server routes for the initial version. Add a separate Python service only if a required parser or AI library makes it necessary.' },
        { title: 'Keep one database', body: 'Use PostgreSQL with pgvector for relational data and vector retrieval.' },
        { title: 'Separate files from metadata', body: 'Store the actual PDF on disk and keep its metadata/path in PostgreSQL.' },
        { title: 'Keep the AI replaceable', body: 'Use a single internal interface such as `generateAnswer()` so Qwen, Gemini and Hugging Face can be swapped.' },
        { title: 'Build basic retrieval first', body: 'Start with vector similarity search. Add keyword search and re-ranking only after measuring retrieval quality.' },
      ],
    }),

    /* ---------- 4. Architecture ---------- */
    section({
      anchor: 'architecture',
      number: '4.',
      heading: 'System Architecture',
      body: 'Figure 2 gives the overall architecture. The browser communicates with the Next.js application. The RAG engine retrieves matching chunks from PostgreSQL/pgvector, reads original files from local storage when needed, and sends the question plus selected context to the configured AI provider. The answer is returned to the chat with document-name and page citations.',
    }),
    figure('architecture', 'Figure 2. Simplified architecture of the Chat-with-PDF RAG application'),
    section({
      heading: 'Layered view',
      body: 'Figure 3 shows the same system as a layered block diagram, identifying the modules inside each layer and the data flow between them.',
    }),
    figure('layered', 'Figure 3. Layered block diagram of the system modules'),

    section({ anchor: 'entities', background: 'slate', number: '4.1', heading: 'Initial Database Entities' }),
    table(
      'Table 3. Initial database entities',
      ['Entity', 'Main fields / purpose'],
      [
        ['users', 'id, name, email, password hash, created_at'],
        ['documents', 'id, user_id, original_name, storage_path, status, page_count, created_at'],
        ['document_chunks', 'id, document_id, page_number, chunk_index, content, embedding vector'],
        ['conversations', 'id, user_id, title, created_at'],
        ['messages', 'id, conversation_id, role, content, created_at'],
      ],
      { background: 'slate' },
    ),

    section({
      anchor: 'privacy',
      number: '4.2',
      heading: 'Local Storage and Privacy Design',
      body: `- Store uploaded files outside the public web directory, for example in a persistent \`./storage/documents\` directory or Docker volume.
- Use generated file IDs rather than user-supplied filenames for physical storage paths.
- Serve a file only after checking the authenticated user's access rights.
- Store the file path, owner ID, original name, MIME type, size and upload status in PostgreSQL.
- Back up the database and files separately; deleting a document also removes its chunks and embeddings.
- Do not send entire PDFs to an external LLM; send only the retrieved passages needed to answer the question.`,
    }),

    /* ---------- 5. Feasibility ---------- */
    section({
      anchor: 'feasibility',
      background: 'slate',
      number: '5.',
      heading: 'Feasibility & Risk Analysis',
      columns: '2',
      cards: [
        { title: 'Technical feasibility', tone: 'indigo', body: 'All components are mature, open-source and well documented. A single Next.js application and a single PostgreSQL database keep the system within the capacity of one developer, and the design calculations (Section 3.3) show modest storage and context requirements.' },
        { title: 'Economic feasibility', tone: 'emerald', body: 'Open-source libraries, existing hardware, local disk storage and pgvector (instead of a paid vector database) keep the total cost below BDT 10,000 (Section 7).' },
        { title: 'Operational feasibility', tone: 'teal', body: 'Users only need a web browser; the chat interface mirrors familiar messaging applications.' },
        { title: 'Schedule feasibility', tone: 'amber', body: 'The deliberately limited MVP scope fits a six-week plan (Section 6), with advanced features explicitly deferred.' },
      ],
    }),
    table(
      'Table 4. Risk Assessment Matrix',
      ['Risk', 'Impact', 'Likelihood', 'Mitigation'],
      [
        ['LLM hallucination / unfaithful answers', 'High', 'Medium', 'Answer-only-from-passages prompt, mandatory citations, "not found" fallback, faithfulness checks'],
        ['Wrong or missing page citations', 'High', 'Medium', 'Keep page number on every chunk; citation-correctness test set'],
        ['Scanned PDFs return no text', 'Medium', 'Medium', 'Detect empty extraction and inform the user; OCR planned for a later version'],
        ['Local hardware too slow for Qwen 2.5', 'Medium', 'Medium', 'Use a smaller quantised model or switch to Gemini via the provider adapter'],
        ['Free-tier quota or pricing changes', 'Medium', 'Medium', 'Never rely on a free tier; set quotas, request limits and usage alerts; keep local option'],
        ["Unauthorised access to another user's files", 'High', 'Low', 'Access check on every file and citation request; generated storage IDs; privacy tests'],
        ['Schedule slippage', 'Medium', 'Medium', 'Fixed MVP scope, weekly deliverables, deferred feature list'],
      ],
      { background: 'slate' },
    ),

    /* ---------- 6. Timeline ---------- */
    section({
      anchor: 'timeline',
      number: '6.',
      heading: 'Project Timeline',
      body: 'The project is planned over six weeks. Table 5 lists the weekly work and deliverables, and Figure 4 shows the corresponding Gantt chart.',
    }),
    table('Table 5. Development plan (6 weeks)', ['Week', 'Work', 'Deliverable'], [
      ['1', 'Project setup, database, authentication, dashboard layout', 'Running Next.js app with PostgreSQL'],
      ['2', 'PDF upload, local storage, text extraction, page metadata', 'Uploaded PDFs can be processed'],
      ['3', 'Chunking, embeddings, pgvector search', 'Relevant passages can be retrieved'],
      ['4', 'LLM integration, grounded prompt, citations, streaming if feasible', 'Working question-answering flow'],
      ['5', 'Document management, chat history, access control, error handling', 'Usable MVP'],
      ['6', 'Test questions, retrieval checks, latency tests, Docker deployment, documentation', 'Demonstrable project and evaluation report'],
    ]),
    figure('gantt', 'Figure 4. Gantt chart of the project timeline'),

    /* ---------- 7. Cost ---------- */
    section({
      anchor: 'cost',
      background: 'slate',
      number: '7.',
      heading: 'Cost Estimation',
      body: 'The project relies on open-source software and existing hardware, so costs are limited to optional hosting, possible API usage and documentation. Table 6 gives the estimated budget (approximate prices).',
    }),
    table(
      'Table 6. Budget summary',
      ['Sl.', 'Item', 'Details', 'Cost (BDT)'],
      [
        ['1', 'AI API usage (contingency)', 'Only if free quota is exceeded', '1,500'],
        ['2', 'VPS hosting (optional)', '2 months, for demo deployment', '2,400'],
        ['3', 'Domain name (optional)', '1 year', '1,500'],
        ['4', 'Internet / data', '2 months', '1,000'],
        ['5', 'Report printing, binding and poster', 'Final submission and presentation', '2,500'],
        ['6', 'Miscellaneous / contingency', '≈ 10%', '900'],
        ['', 'Total', '', '9,800'],
      ],
      { background: 'slate', highlightLast: true },
    ),
    section({
      anchor: 'cost-control',
      background: 'slate',
      number: '7.1',
      heading: 'Cost-Control Plan',
      body: `- Use open-source libraries and existing hardware during development.
- Use local disk storage instead of paid object storage for the prototype.
- Use PostgreSQL/pgvector instead of paying for a separate vector database.
- Generate embeddings once per document and reuse them until the document changes.
- Retrieve a small number of relevant chunks and limit response length.
- Set provider quotas, request limits and usage alerts before using a paid API.
- Treat hosted free tiers as changeable and never assume that an API will remain free.`,
    }),

    /* ---------- 8. Outcomes ---------- */
    section({
      anchor: 'outcomes',
      number: '8.',
      heading: 'Expected Outcomes',
      body: `- A tested, working Chat-with-PDF web application (MVP) that answers questions with document and page citations.
- A modular RAG pipeline with a replaceable AI provider adapter supporting local (Qwen 2.5) and hosted (Gemini, Hugging Face) models.
- A Docker Compose deployment that can be reproduced on another machine.
- An evaluation report covering citation correctness, faithfulness, retrieval quality and latency.
- Technical report, poster and presentation with a live demonstration.`,
    }),
    section({
      anchor: 'evaluation',
      background: 'slate',
      number: '8.1',
      heading: 'Evaluation and Success Criteria',
      columns: '3',
      cards: [
        { title: 'Citation correctness', tone: 'emerald', body: 'Check that each citation points to the correct source page.' },
        { title: 'Faithfulness', tone: 'emerald', body: 'Check whether answer claims are supported by retrieved passages (optionally measured with RAGAS [7]).' },
        { title: 'Retrieval quality', tone: 'emerald', body: 'Prepare a small set of test questions with known relevant pages.' },
        { title: 'Latency', tone: 'emerald', body: 'Record document indexing time and question-response time on the target machine.' },
        { title: 'Privacy', tone: 'emerald', body: "Verify that users cannot access another user's documents or citations." },
        { title: 'Reliability', tone: 'emerald', body: 'Test invalid files, empty PDFs, provider failures and interrupted processing.' },
      ],
    }),

    /* ---------- 9. References ---------- */
    section({
      anchor: 'references',
      number: '9.',
      heading: 'References',
      body: `- [1] P. Lewis et al., "Retrieval-augmented generation for knowledge-intensive NLP tasks," in *Proc. Adv. Neural Inf. Process. Syst. (NeurIPS)*, vol. 33, 2020, pp. 9459–9474.
- [2] A. Vaswani et al., "Attention is all you need," in *Proc. Adv. Neural Inf. Process. Syst. (NeurIPS)*, vol. 30, 2017, pp. 5998–6008.
- [3] N. Reimers and I. Gurevych, "Sentence-BERT: Sentence embeddings using Siamese BERT-networks," in *Proc. Conf. Empirical Methods Natural Lang. Process. (EMNLP)*, 2019, pp. 3982–3992.
- [4] V. Karpukhin et al., "Dense passage retrieval for open-domain question answering," in *Proc. Conf. Empirical Methods Natural Lang. Process. (EMNLP)*, 2020, pp. 6769–6781.
- [5] Y. Gao et al., "Retrieval-augmented generation for large language models: A survey," *arXiv preprint* arXiv:2312.10997, 2023.
- [6] J. Johnson, M. Douze, and H. Jégou, "Billion-scale similarity search with GPUs," *IEEE Trans. Big Data*, vol. 7, no. 3, pp. 535–547, 2021.
- [7] S. Es, J. James, L. Espinosa-Anke, and S. Schockaert, "RAGAS: Automated evaluation of retrieval augmented generation," in *Proc. 18th Conf. Eur. Chapter Assoc. Comput. Linguistics: System Demonstrations*, 2024, pp. 150–158.
- [8] S. Robertson and H. Zaragoza, "The probabilistic relevance framework: BM25 and beyond," *Found. Trends Inf. Retr.*, vol. 3, no. 4, pp. 333–389, 2009.
- [9] Z. Ji et al., "Survey of hallucination in natural language generation," *ACM Comput. Surv.*, vol. 55, no. 12, pp. 1–38, 2023.
- [10] Y. A. Malkov and D. A. Yashunin, "Efficient and robust approximate nearest neighbor search using hierarchical navigable small world graphs," *IEEE Trans. Pattern Anal. Mach. Intell.*, vol. 42, no. 4, pp. 824–836, 2020.
- [11] Ollama, "qwen2.5," *Ollama Model Library*. [Online]. Available: [https://ollama.com/library/qwen2.5](https://ollama.com/library/qwen2.5)
- [12] Google, "Gemini API pricing," *Google AI for Developers*. [Online]. Available: [https://ai.google.dev/gemini-api/docs/pricing](https://ai.google.dev/gemini-api/docs/pricing)
- [13] Hugging Face, "Inference Providers pricing," *Hugging Face Documentation*. [Online]. Available: [https://huggingface.co/docs/inference-providers/pricing](https://huggingface.co/docs/inference-providers/pricing)
- [14] pgvector, "pgvector: Open-source vector similarity search for Postgres," *GitHub*. [Online]. Available: [https://github.com/pgvector/pgvector](https://github.com/pgvector/pgvector)
- [15] Vercel, "Next.js documentation." [Online]. Available: [https://nextjs.org/docs](https://nextjs.org/docs)`,
    }),

    /* ---------- 10. Mapping ---------- */
    section({
      anchor: 'mapping',
      background: 'slate',
      number: '10.',
      heading: 'Detailed Mapping of CO-PO-KP-CEP-CEA',
      body: 'Table 7 maps the Course Outcomes (CO) of this project to Program Outcomes (PO), Knowledge Profiles (K), Complex Engineering Problem attributes (EP) and Complex Engineering Activity attributes (EA). Tables 8 and 9 explain how the project satisfies the CEP and CEA attributes.',
    }),
    table(
      'Table 7. CO-PO-KP-CEP-CEA mapping',
      ['CO', 'Course Outcome Statement', 'PO', 'KP', 'CEP', 'CEA'],
      [
        ['CO1', 'Identify and analyse the problem of reliable information retrieval from PDF documents through literature review of LLMs and RAG.', 'PO2', 'K2, K4, K8', 'EP1, EP3', 'EA1'],
        ['CO2', 'Design a simple, modular RAG-based web application that meets functional and non-functional requirements under constraints of accuracy, cost and privacy.', 'PO3', 'K5', 'EP1, EP2, EP3', 'EA1, EA3'],
        ['CO3', 'Apply modern tools (Next.js, PostgreSQL/pgvector, embedding models, LLM providers, Docker) to implement and deploy the system.', 'PO5', 'K6', 'EP1, EP7', 'EA1, EA3'],
        ['CO4', 'Evaluate the system using citation correctness, faithfulness, retrieval quality and latency, and interpret the results.', 'PO4', 'K8', 'EP3, EP4', 'EA3, EA5'],
        ['CO5', 'Assess the societal, ethical and legal implications of the system, including data privacy, hallucination risk and use of third-party AI services.', 'PO6, PO8', 'K7', 'EP4, EP6', 'EA4'],
        ['CO6', "Manage the project's time and budget and communicate results through report, poster and presentation.", 'PO10, PO11', '—', 'EP6', 'EA2'],
      ],
      { background: 'slate' },
    ),
    table(
      'Table 8. Attributes of Complex Engineering Problem (CEP) addressed',
      ['Code', 'Attribute', 'How it is addressed in this project'],
      [
        ['EP1', 'Depth of knowledge required', 'Requires knowledge of NLP, embeddings, vector similarity search (HNSW), databases, web engineering and security.'],
        ['EP2', 'Range of conflicting requirements', 'Trade-offs between answer quality vs. cost, local privacy vs. hosted model speed, and chunk size vs. context completeness.'],
        ['EP3', 'Depth of analysis required', 'No single obvious solution; chunk size, top-k and prompt design must be tested and tuned against evaluation questions.'],
        ['EP4', 'Familiarity of issues', 'Hallucination control and grounded, cited generation are recent, not yet routinely solved problems.'],
        ['EP6', 'Extent of stakeholder involvement', 'Needs of students, researchers and institutions with differing privacy, cost and accuracy expectations.'],
        ['EP7', 'Interdependence', 'Interdependent modules: PDF extractor, chunker, embedder, pgvector, AI provider adapter and UI.'],
      ],
      { background: 'slate' },
    ),
    table(
      'Table 9. Attributes of Complex Engineering Activities (CEA) addressed',
      ['Code', 'Attribute', 'How it is addressed in this project'],
      [
        ['EA1', 'Range of resources', 'Uses computing resources, ML models, a database, open-source frameworks and optional cloud AI services.'],
        ['EA2', 'Level of interaction', 'Requires interaction with the supervisor and test users, and evaluation of their feedback.'],
        ['EA3', 'Innovation', 'Low-cost, provider-agnostic RAG design with page-level citations and a local-first privacy option.'],
        ['EA4', 'Consequences for society and environment', 'Improves access to knowledge while addressing privacy, misinformation and the energy cost of LLM inference.'],
        ['EA5', 'Familiarity', 'Extends beyond conventional CRUD applications into emerging generative-AI engineering practice.'],
      ],
      { background: 'slate' },
    ),

    /* ---------- 11. Approval ---------- */
    section({
      anchor: 'approval',
      number: '11.',
      heading: 'Supervisor Comments & Approval',
      body: 'I approve this proposal for further work and development.',
      columns: '1',
      cards: [
        {
          title: 'Approval record',
          tone: 'indigo',
          body: `Comments: ______________________________________________

Supervisor Name: ______________________

Signature: ______________________ Date: ____________

Approved by the PGDIT Program Coordinator: ______________________ Date: ____________`,
        },
      ],
    }),

    table(
      'Proposal formatting guidelines',
      ['Element', 'Format'],
      [
        ['Font Face', 'Times New Roman'],
        ['Font Size', '12 pt (body), 14 pt bold (titles)'],
        ['Line Spacing', '1.5'],
        ['Margin', '1 inch (all sides)'],
        ['Text Alignment', 'Justified'],
        ['Figure/Table Caption', 'Font Size 11, italic, centered below figures and above tables'],
        ['Page Numbering', 'Bottom center'],
      ],
      { anchor: 'formatting', background: 'slate' },
    ),

    {
      blockType: 'ctaBanner',
      heading: 'Try the Chat-with-PDF workspace',
      description:
        'Create a free account, upload a text-based PDF and ask questions — every answer shows clickable page citations.',
      buttons: [
        { label: 'Create an Account', url: '/register', style: 'primary' },
        { label: 'Login', url: '/login', style: 'secondary' },
      ],
    },
  ],
}
