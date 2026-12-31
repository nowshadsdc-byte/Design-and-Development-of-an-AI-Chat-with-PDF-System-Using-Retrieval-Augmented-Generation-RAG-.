import type { Block } from 'payload'

import { anchorField } from '../shared'

export const PageHeader: Block = {
  slug: 'pageHeader',
  interfaceName: 'PageHeaderBlock',
  labels: { singular: 'Page Header', plural: 'Page Headers' },
  fields: [
    anchorField,
    { name: 'badge', type: 'text' },
    { name: 'eyebrow', type: 'text' },
    { name: 'title', type: 'textarea', required: true },
    { name: 'description', type: 'textarea' },
    {
      name: 'facts',
      type: 'array',
      admin: { description: 'Key/value facts shown as cards (e.g. Supervisor, Session)' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'value', type: 'text', required: true },
          ],
        },
      ],
    },
    {
      name: 'links',
      type: 'array',
      admin: { description: 'Quick-jump chips (table of contents)' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'href', type: 'text', required: true },
          ],
        },
      ],
    },
  ],
}
