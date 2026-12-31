import { APIError, type Field, type GlobalConfig, type Tab } from 'payload'

import { isAdmin, userIsAdmin } from '@/access/isAdmin'
import { readStoredSettings, resolveSubmittedKey, toAIConfig } from '@/ai/config'
import {
  AI_SECTIONS,
  type AISection,
  type AISectionValues,
  getProvider,
  missingSettings,
  providersFor,
} from '@/ai/providers'
import { decryptKey, encryptKey, maskKey } from '@/ai/secrets'
import { testConnection } from '@/ai/testConnection'

const SECTION_NAMES: Record<AISection, string> = { llm: 'LLM', embedding: 'Embedding', ocr: 'OCR' }

const COMPONENTS = '@/globals/AISettings/components'

type SectionOptions = {
  name: AISection
  label: string
  description: string
  defaultProvider: string
  defaultModel: string
  extraFields?: Field[]
}

const aiTab = ({
  name,
  label,
  description,
  defaultProvider,
  defaultModel,
  extraFields = [],
}: SectionOptions): Tab => {
  // OCR is optional: its settings stay hidden until it is switched on
  const visible = (siblingData: AISectionValues) => name !== 'ocr' || Boolean(siblingData?.enabled)
  const condition = (_: unknown, siblingData: AISectionValues) => visible(siblingData)

  return {
    name,
    label,
    description,
    fields: [
      ...(name === 'ocr'
        ? [
            {
              name: 'enabled',
              label: 'Enable OCR',
              type: 'checkbox',
              defaultValue: false,
              admin: { description: 'Only needed for scanned PDFs. Not required for the MVP.' },
            } satisfies Field,
          ]
        : []),
      {
        type: 'row',
        admin: { condition },
        fields: [
          {
            name: 'provider',
            type: 'select',
            defaultValue: defaultProvider,
            options: providersFor(name).map(({ label, value }) => ({ label, value })),
            admin: { width: '50%' },
          },
          {
            name: 'model',
            type: 'text',
            defaultValue: defaultModel,
            admin: {
              width: '50%',
              components: {
                Field: {
                  path: `${COMPONENTS}/ModelField#ModelField`,
                  clientProps: { section: name },
                },
              },
            },
          },
        ],
      },
      {
        name: 'baseUrl',
        label: 'Base URL',
        type: 'text',
        admin: {
          condition: (_, siblingData) =>
            visible(siblingData) && Boolean(getProvider(siblingData?.provider)?.customBaseUrl),
          description:
            'Address of the OpenAI-compatible API. Leave empty for a local Ollama (http://localhost:11434/v1).',
        },
        validate: (value: string | null | undefined) => {
          if (!value?.trim()) return true
          try {
            if (/^https?:$/.test(new URL(value.trim()).protocol)) return true
          } catch {
            // not a URL
          }
          return 'Enter a full URL starting with http:// or https://'
        },
      },
      {
        name: 'apiKey',
        label: 'API Key',
        type: 'text',
        admin: {
          condition,
          components: { Field: `${COMPONENTS}/ApiKeyField#ApiKeyField` },
        },
        hooks: {
          // The stored key never leaves the server, only its last 4 characters
          afterRead: [
            ({ value, req }) => {
              const key = decryptKey(req.payload, value)
              return key ? maskKey(key) : null
            },
          ],
        },
      },
      ...extraFields,
      {
        name: 'test',
        type: 'ui',
        admin: {
          condition,
          components: {
            Field: {
              path: `${COMPONENTS}/TestConnection#TestConnection`,
              clientProps: { section: name },
            },
          },
        },
      },
    ],
  }
}

export const AISettings: GlobalConfig = {
  slug: 'ai-settings',
  label: 'AI API Settings',
  access: {
    read: isAdmin,
    update: isAdmin,
  },
  admin: {
    group: 'Settings',
    description: 'Connect the AI services used by the PDF chat. API keys are stored encrypted.',
  },
  fields: [
    {
      name: 'overview',
      type: 'ui',
      admin: { components: { Field: `${COMPONENTS}/Overview#Overview` } },
    },
    {
      type: 'tabs',
      tabs: [
        aiTab({
          name: 'llm',
          label: 'LLM',
          description: 'Large Language Model: writes answers from the passages found in the PDF.',
          defaultProvider: 'gemini',
          defaultModel: 'gemini-3.8-flash',
        }),
        aiTab({
          name: 'embedding',
          label: 'Embedding Model',
          description: 'Turns PDF text and user questions into vectors for semantic search.',
          defaultProvider: 'gemini',
          defaultModel: 'gemini-embedding-2',
          extraFields: [
            {
              name: 'dimensions',
              type: 'number',
              defaultValue: 768,
              min: 1,
              max: 16000,
              admin: {
                step: 1,
                description:
                  'Vector size. Leave empty for the model default. pgvector HNSW indexes support up to 2000. After changing the model or size, all PDFs must be embedded again.',
              },
            },
          ],
        }),
        aiTab({
          name: 'ocr',
          label: 'OCR (Optional)',
          description: 'Reads text from scanned PDFs, using an OCR service or a vision model.',
          defaultProvider: 'mistral',
          defaultModel: 'mistral-ocr-latest',
        }),
      ],
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        const stored = await readStoredSettings(req.payload, req)
        for (const section of AI_SECTIONS) {
          const values = data[section] as AISectionValues | undefined
          if (!values) continue
          const { key, error } = resolveSubmittedKey(req.payload, values, stored[section])
          // Shown as a toast, which would split the text at ":" and ","
          if (error) throw new APIError(`${error} (${SECTION_NAMES[section]} tab)`, 400, null, true)
          values.apiKey = key ? encryptKey(req.payload, key) : null
        }

        return data
      },
    ],
  },
  endpoints: [
    {
      // POST /api/globals/ai-settings/test: tries the values in the form, saved or not
      path: '/test',
      method: 'post',
      handler: async (req) => {
        if (!userIsAdmin(req.user)) {
          return Response.json({ ok: false, message: 'Forbidden' }, { status: 403 })
        }

        const body = await req.json?.().catch(() => null)
        const section = AI_SECTIONS.find((name) => name === body?.section)
        if (!section || !body.values || typeof body.values !== 'object') {
          return Response.json({ ok: false, message: 'Invalid request' }, { status: 400 })
        }

        const values = body.values as AISectionValues
        const stored = await readStoredSettings(req.payload, req)
        const { key, error } = resolveSubmittedKey(req.payload, values, stored[section])
        if (error) return Response.json({ ok: false, message: error })

        const missing = missingSettings({ ...values, apiKey: key })
        if (missing.length) {
          return Response.json({ ok: false, message: `Please fill in: ${missing.join(', ')}` })
        }
        return Response.json(await testConnection(section, toAIConfig(values, key)))
      },
    },
  ],
}
