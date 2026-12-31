'use client'
import { Pill, useAllFormFields } from '@payloadcms/ui'
import { reduceFieldsToValues } from 'payload/shared'
import React from 'react'

import { AI_SECTIONS, type AISection, type AISectionValues, missingSettings } from '@/ai/providers'

const names: Record<AISection, string> = { llm: 'LLM', embedding: 'Embedding', ocr: 'OCR' }

export const Overview: React.FC = () => {
  const [fields] = useAllFormFields()
  const data = reduceFieldsToValues(fields, true) as Partial<Record<AISection, AISectionValues>>

  return (
    <div className="field-type" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
      {AI_SECTIONS.map((section) => {
        const values = data[section] ?? {}
        const off = section === 'ocr' && !values.enabled
        const missing = off ? [] : missingSettings(values)
        const status = off
          ? 'Off (optional)'
          : missing.length
            ? `${missing.join(', ')} missing`
            : 'Configured'
        return (
          <Pill key={section} pillStyle={off ? 'light' : missing.length ? 'warning' : 'success'}>
            {names[section]}: {status}
          </Pill>
        )
      })}
    </div>
  )
}
