import { embed } from '@/ai/client'
import type { AIConfig } from '@/ai/config'

/** Identifies vectors that can be compared with each other */
export const embeddingModelId = (config: AIConfig): string =>
  `${config.provider}/${config.model}/${config.dimensions ?? 'default'}`

type Format = { query: (text: string) => string; document: (text: string, title: string) => string }

/** Some models expect questions and passages to be marked as such */
const formatFor = (model: string): Format => {
  if (model.startsWith('gemini-embedding-2')) {
    return {
      query: (text) => `task: question answering | query: ${text}`,
      document: (text, title) => `title: ${title} | text: ${text}`,
    }
  }
  if (model.startsWith('nomic-embed-text')) {
    return {
      query: (text) => `search_query: ${text}`,
      document: (text) => `search_document: ${text}`,
    }
  }
  return { query: (text) => text, document: (text) => text }
}

export const embedPassages = (config: AIConfig, title: string, passages: string[]) => {
  const format = formatFor(config.model)
  return embed(
    config,
    passages.map((text) => format.document(text, title)),
    { retries: 5 },
  )
}

export const embedQuestions = (config: AIConfig, questions: string[]) => {
  const format = formatFor(config.model)
  return embed(config, questions.map(format.query), { retries: 1 })
}
