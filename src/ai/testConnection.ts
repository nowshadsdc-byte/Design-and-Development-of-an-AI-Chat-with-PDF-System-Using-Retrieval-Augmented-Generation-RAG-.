import { chat, embed, ProviderError, readImage } from './client'
import type { AIConfig } from './config'
import type { AISection } from './providers'

export type TestResult = { ok: boolean; message: string }

// Local models may have to be loaded into memory first
const TIMEOUT_MS = 60_000

/** Small PNG that reads "RAG 4821" */
const OCR_SAMPLE =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAABuAgMAAAB3pWHvAAAADFBMVEX///8EBARgYGCzs7MlHam4AAAACXBIWXMAAAsTAAALEwEAmpwYAAAD2UlEQVRo3u2XvXLTQBDHZXlUqFBS6RFETeMiMwz4EVRoJU2iYVwDhYcXwC+hR0iBoOABKDTDM+gRKNKloYACsZ+yZZL4TMttEY8uez/d7e3+9xQE3rx58+bNmzdv3rx58/aE/eo+/z24vJffy14HXj3JyIBMOW2to1c49uXAq10TuZWxi+l/Q38aDeIDhS6PhsqD5QKhVwAVvwfgRsbBBb0RguJWPLadnBaMRiTs6MGWsnBCcyRCAN0ojzWTU0zoUJcQTa+NT6CrcRzvZLkLXU1IwbyS3esuEJ3AJqTXpdBfyGuzE+halklOSUUbJkjDY5NTSugInwc8jKGWX4qQAzpmZly0W1kkPUXyHmEgeoW4Fe6EgkK/uAIXtJzTqh74ONNyP6YJsxbPuJRsiUGOyQEd8rlkTZpzeGoBWookJeHShhaKrpwlkqEOaMGkecbHA7mEYaM+UcHonJGccfTnCl67oANGDxuK57TcITefZobmXfYYj/fu6HYbVTxPgpxaqQ8bCwhyl50WS1aG7gGBdVzyPEmNF+YDOzvGBKw8Eb0J3Y6Ry23HU5OjGSEElnyRKgH5Peud0AnNxaXwGcUwd0kqRhM2U/2i3T0PnNAROXFmrWXeoUV1IIW+XZqucMm4oVvQpVDMoyN0ljMadfHWUj0tXNAoT79vWYooPSiXo2rugtXPOZPtNbxtXNAwCSidE+XyEXqJCcPoq6kFhKLvbugdVwbutNZAXo6dtkeqEQ6ItgLTb0f0jVVfpvLGgi/pEFeBHuP1nR5jZrp+Gn3dm2YQNpqjV7WgVwgaJFZtFbigb8axLadip+w4QpN2cKEX0g4I2QSOyRdzTi3hTdd9BE2+PZraA6Hb3DQg0hx0QMsqQjtQRl+O4/dCEqQXNPHk1mCtzaVk2iLQSwD1Eyt0VlgRURwVqvBrd3QqqqS3D5MnQetww92FjzqBjTuaO2xklx0T1YfQ1Dwz68cu6IT2KZKDJWyt4BjdK7qtAnd0CLkJJrbcpW74kVWH07XKSfnoYNLGNE3nChpTZRzhw/0U63jq9E5oqjLpshSWoThASzUdZEgGwTlocpe7AdWbSkQ7Q095PRRnoSlF9rdPqbYLmKOtGiE/C40ponmR4OSEO8NglRHsNQRfHO7v3aHbnS/XbF5wWOHtt7vDu/ukfCU6oNR0Xe+KxtpNTIO3dnUv+xk6huufuJF4/4XihMYyMOWgUMZHXwXBwVdBdC46La2Pc0dtYX4NVcEDPuMz0Sv4oeXLN2D8foN3wRE65k8ed/Qj9rL7+sB36qd/QXnz5s2bN2/evHnz5u2/sz/i5aSOBBu0aAAAAABJRU5ErkJggg=='
const OCR_SAMPLE_DIGITS = '4821'

const testLLM = async (config: AIConfig): Promise<TestResult> => {
  const answer = await chat(config, [{ role: 'user', content: 'Reply with the single word: OK' }], {
    timeoutMs: TIMEOUT_MS,
  })
  return { ok: true, message: `${config.model} replied: "${answer.slice(0, 80)}"` }
}

const testEmbedding = async (config: AIConfig): Promise<TestResult> => {
  const [vector] = await embed(config, ['Connection test'], { timeoutMs: TIMEOUT_MS })
  const size = vector.length
  if (config.dimensions && size !== config.dimensions) {
    return {
      ok: false,
      message: `The model returned ${size} dimensions, not ${config.dimensions}. Set Dimensions to ${size}.`,
    }
  }
  return { ok: true, message: `${config.model} returned a vector with ${size} dimensions.` }
}

const testOCR = async (config: AIConfig): Promise<TestResult> => {
  const text = await readImage(config, OCR_SAMPLE, { timeoutMs: TIMEOUT_MS })
  const read = text.slice(0, 80)
  return text.replace(/\s/g, '').includes(OCR_SAMPLE_DIGITS)
    ? { ok: true, message: `${config.model} read the sample image: "${read}"` }
    : { ok: false, message: `Connected, but the sample "RAG 4821" was read as "${read}".` }
}

const tests: Record<AISection, (config: AIConfig) => Promise<TestResult>> = {
  llm: testLLM,
  embedding: testEmbedding,
  ocr: testOCR,
}

const describeError = (error: unknown, config: AIConfig): string => {
  if (error instanceof ProviderError) return error.message
  if (error instanceof Error && error.name === 'TimeoutError') {
    return `No answer within ${TIMEOUT_MS / 1000} seconds.`
  }
  return `Could not reach ${config.baseUrl}. Check the address and that the server is running.`
}

/** Sends one small real request to the provider. Never throws and never reveals the key. */
export const testConnection = async (section: AISection, config: AIConfig): Promise<TestResult> => {
  try {
    return await tests[section](config)
  } catch (error) {
    let message = describeError(error, config)
    if (config.apiKey) message = message.replaceAll(config.apiKey, '[API key]')
    return { ok: false, message: message.slice(0, 400) }
  }
}
