import { extractText, getDocumentProxy, renderPageAsImage } from 'unpdf'

import { mapLimited, readImage } from '@/ai/client'
import type { AIConfig } from '@/ai/config'

import { RagError } from './errors'

const MAX_PAGES = 500
const MAX_IMAGE_PIXELS = 40_000_000
/** Pages with less text than this are treated as scanned */
const MIN_PAGE_TEXT = 20
const OCR_WIDTH = 1600
const OCR_CONCURRENCY = 3

/**
 * drizzle-kit, which Payload loads in development to push the schema, adds an enumerable
 * `random` method to every array. PDF.js refuses to run then, so hide such additions from it.
 */
const hideArrayExtensions = () => {
  for (const key of Object.keys(Array.prototype)) {
    Object.defineProperty(Array.prototype, key, { enumerable: false })
  }
}

/** The text of every page. Scanned pages are read with OCR when it is configured. */
export const extractPages = async (data: Uint8Array, ocr: AIConfig | null): Promise<string[]> => {
  hideArrayExtensions()
  const pdf = await getDocumentProxy(data, {
    maxImageSize: MAX_IMAGE_PIXELS,
    verbosity: 0,
  }).catch((error) => {
    throw new RagError(
      error?.name === 'PasswordException'
        ? 'This PDF is password protected. Please upload an unlocked copy.'
        : 'This PDF could not be read. The file may be damaged.',
      400,
      error,
    )
  })

  try {
    if (pdf.numPages > MAX_PAGES) {
      throw new RagError(`This PDF has ${pdf.numPages} pages. The limit is ${MAX_PAGES}.`)
    }

    const { text: pages } = await extractText(pdf)
    const scanned = pages.flatMap((text, i) => (text.trim().length < MIN_PAGE_TEXT ? [i] : []))

    if (ocr) {
      await mapLimited(scanned, OCR_CONCURRENCY, async (i) => {
        const image = await renderPageAsImage(pdf, i + 1, {
          canvasImport: () => import('@napi-rs/canvas'),
          width: OCR_WIDTH,
          format: 'jpeg',
          quality: 0.85,
          toDataURL: true,
        })
        pages[i] = (await readImage(ocr, image, { timeoutMs: 120_000, retries: 3 })) || pages[i]
      })
    }

    if (!pages.some((text) => text.trim())) {
      throw new RagError(
        ocr
          ? 'No text was found in this PDF.'
          : 'This looks like a scanned PDF without text. An administrator can enable OCR in AI API Settings.',
      )
    }
    return pages
  } finally {
    await pdf.loadingTask.destroy()
  }
}
