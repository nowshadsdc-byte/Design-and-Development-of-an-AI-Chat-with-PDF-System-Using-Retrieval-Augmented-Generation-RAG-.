import type { Block } from 'payload'

import { anchorField, simpleLink } from '../shared'

export const RagHero: Block = {
  slug: 'ragHero',
  interfaceName: 'RagHeroBlock',
  labels: { singular: 'RAG Hero', plural: 'RAG Heroes' },
  fields: [
    anchorField,
    { name: 'badge', type: 'text' },
    { name: 'titleBefore', type: 'text', label: 'Title (before highlight)' },
    { name: 'titleHighlight', type: 'text', label: 'Title (gradient highlight)' },
    { name: 'titleAfter', type: 'text', label: 'Title (after highlight)' },
    { name: 'description', type: 'textarea' },
    simpleLink('primaryCta', 'Primary button'),
    simpleLink('secondaryCta', 'Secondary button'),
    {
      name: 'preview',
      type: 'group',
      label: 'Chat preview card',
      fields: [
        { name: 'show', type: 'checkbox', defaultValue: true },
        { name: 'fileLabel', type: 'text' },
        { name: 'statusLabel', type: 'text' },
        { name: 'question', type: 'textarea' },
        { name: 'answer', type: 'textarea', admin: { description: 'Supports **bold**' } },
        {
          name: 'sources',
          type: 'array',
          fields: [
            { name: 'label', type: 'text', required: true },
            {
              name: 'color',
              type: 'select',
              defaultValue: 'indigo',
              options: [
                { label: 'Indigo', value: 'indigo' },
                { label: 'Teal', value: 'teal' },
              ],
            },
          ],
        },
      ],
    },
  ],
}
