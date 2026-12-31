export type Chunk = { page: number; content: string }

/** Roughly 400-500 tokens of English text */
const MAX_CHARS = 1800
const OVERLAP_CHARS = 200

const clean = (text: string): string =>
  text
    // PostgreSQL cannot store NUL characters
    .replace(/\u0000/g, '')
    .replace(/\r\n?/g, '\n')
    // Words hyphenated across lines
    .replace(/(\p{L})-\n(\p{Ll})/gu, '$1$2')
    .replace(/[^\S\n]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

/** End of the last paragraph, sentence, line or word that fits; hard cut as a last resort */
const findBreak = (text: string, start: number, limit: number): number => {
  const slice = text.slice(start, limit)
  const minimum = Math.floor(slice.length / 2)
  for (const pattern of [/\n\n/g, /[.!?।](?=\s)/g, /\n/g, / /g]) {
    let end = -1
    for (const match of slice.matchAll(pattern)) end = match.index + match[0].length
    if (end > minimum) return start + end
  }
  return limit
}

/** Splits each page separately, so that every passage has exactly one page number to cite */
export const chunkPages = (pages: string[]): Chunk[] =>
  pages.flatMap((raw, pageIndex) => {
    const text = clean(raw)
    const chunks: Chunk[] = []
    let start = 0
    while (start < text.length) {
      const limit = start + MAX_CHARS
      const end = limit >= text.length ? text.length : findBreak(text, start, limit)
      const content = text.slice(start, end).trim()
      if (content) chunks.push({ page: pageIndex + 1, content })
      if (end >= text.length) break

      // Repeat a little text, starting at a word, so nothing is lost at the border
      const overlap = text.slice(end - OVERLAP_CHARS, end)
      const word = overlap.search(/\s/)
      start = word >= 0 ? end - OVERLAP_CHARS + word + 1 : end
    }
    return chunks
  })
