'use client'
import { Banner, Button, useAllFormFields, useConfig } from '@payloadcms/ui'
import { reduceFieldsToValues } from 'payload/shared'
import React, { useState } from 'react'

import type { AISection } from '@/ai/providers'
import type { TestResult } from '@/ai/testConnection'

export const TestConnection: React.FC<{ section: AISection }> = ({ section }) => {
  const { config } = useConfig()
  const [fields] = useAllFormFields()
  const values = reduceFieldsToValues(fields, true)[section]
  const snapshot = JSON.stringify(values)
  const [testing, setTesting] = useState(false)
  const [result, setResult] = useState<(TestResult & { snapshot: string }) | null>(null)

  const runTest = async () => {
    setTesting(true)
    setResult(null)
    try {
      const response = await fetch(`${config.routes.api}/globals/ai-settings/test`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ section, values }),
      })
      const json = await response.json()
      setResult({
        snapshot,
        ok: json.ok === true,
        message: json.message ?? json.errors?.[0]?.message ?? 'The test failed.',
      })
    } catch {
      setResult({
        snapshot,
        ok: false,
        message: 'The test could not be started. Please try again.',
      })
    } finally {
      setTesting(false)
    }
  }

  return (
    <div className="field-type">
      <Button buttonStyle="secondary" disabled={testing} onClick={runTest} type="button">
        {testing ? 'Testing…' : 'Test Connection'}
      </Button>
      <div aria-live="polite">
        {/* A result only counts for the values it was made with */}
        {result?.snapshot === snapshot && (
          <Banner type={result.ok ? 'success' : 'error'}>
            {result.ok ? 'Connected. ' : 'Not connected. '}
            {result.message}
          </Banner>
        )}
      </div>
      <div className="field-description">
        Sends one small request with the values above. Remember to save afterwards.
      </div>
    </div>
  )
}
