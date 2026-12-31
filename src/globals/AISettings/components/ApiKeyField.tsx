'use client'
import type { TextFieldClientComponent } from 'payload'

import { FieldDescription, PasswordField, useField } from '@payloadcms/ui'
import React from 'react'

import { KEY_MASK } from '@/ai/providers'

const alwaysValid = () => true as const

export const ApiKeyField: TextFieldClientComponent = ({ field, path }) => {
  const { value } = useField<string>({ path })
  const saved = value?.startsWith(KEY_MASK)
  const ending = saved ? value.slice(KEY_MASK.length) : ''

  return (
    <div
      className="field-type"
      // Select everything on focus, so that pasting replaces the masked key
      onFocus={(e) => {
        if (e.target instanceof HTMLInputElement) e.target.select()
      }}
    >
      <PasswordField
        autoComplete="new-password"
        field={{ name: field.name, label: field.label }}
        path={path}
        validate={alwaysValid}
      />
      <FieldDescription
        description={
          saved
            ? `A key is saved${ending ? ` (ends in ${ending})` : ''}. Paste a new key to replace it, or clear the field to remove it.`
            : 'Paste the key from your provider. It is encrypted when you save. Ollama needs no key.'
        }
        path={path}
      />
    </div>
  )
}
