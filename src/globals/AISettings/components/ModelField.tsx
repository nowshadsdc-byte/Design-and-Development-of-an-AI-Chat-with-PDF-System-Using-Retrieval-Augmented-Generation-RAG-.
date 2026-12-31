'use client'
import type { TextFieldClientProps } from 'payload'

import { TextInput, useField, useFormFields } from '@payloadcms/ui'
import React, { useEffect, useRef } from 'react'

import { type AISection, getProvider } from '@/ai/providers'

type Props = TextFieldClientProps & { section: AISection }

export const ModelField: React.FC<Props> = ({ field, path, section }) => {
  const { disabled, setValue, showError, value } = useField<string>({ path })
  const provider = useFormFields(([fields]) => fields[`${section}.provider`]?.value)
  const suggestions = getProvider(provider)?.models[section] ?? []

  // A model name belongs to its provider: start over when another provider is picked
  const previousProvider = useRef(provider)
  useEffect(() => {
    const previous = previousProvider.current
    previousProvider.current = provider
    if (previous === undefined || previous === provider) return
    setValue(getProvider(provider)?.models[section]?.[0] ?? '')
  }, [provider, section, setValue])

  return (
    <div style={{ flex: '1 1 0', minWidth: 240 }}>
      <TextInput
        description={
          suggestions.length ? undefined : "Enter the model ID from the provider's website."
        }
        label={field.label}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setValue(e.target.value)}
        path={path}
        readOnly={disabled}
        showError={showError}
        value={value ?? ''}
      />
      {suggestions.length > 0 && (
        <div className="field-description" style={{ display: 'block' }}>
          Suggested:{' '}
          {suggestions.map((model, i) => (
            <React.Fragment key={model}>
              {i > 0 && ', '}
              <button
                disabled={disabled}
                onClick={() => setValue(model)}
                style={{
                  background: 'none',
                  border: 0,
                  color: 'inherit',
                  cursor: 'pointer',
                  font: 'inherit',
                  padding: 0,
                  textDecoration: 'underline',
                }}
                type="button"
              >
                {model}
              </button>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  )
}
