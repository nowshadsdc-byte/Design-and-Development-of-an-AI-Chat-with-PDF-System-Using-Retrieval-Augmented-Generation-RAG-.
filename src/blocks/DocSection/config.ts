import type { Block } from 'payload'

import { anchorField, backgroundField, inlineHelp } from '../shared'

export const DocSection: Block = {
  slug: 'docSection',
  interfaceName: 'DocSectionBlock',
  labels: { singular: 'Document Section', plural: 'Document Sections' },
  fields: [
    anchorField,
    backgroundField,
    {
      type: 'row',
      fields: [
        { name: 'number', type: 'text', admin: { width: '20%', description: 'e.g. 1.2' } },
        { name: 'eyebrow', type: 'text', admin: { width: '80%' } },
      ],
    },
    { name: 'heading', type: 'text', required: true },
    { name: 'body', type: 'textarea', admin: { description: inlineHelp, rows: 8 } },
    {
      name: 'columns',
      type: 'select',
      defaultValue: '2',
      options: [
        { label: '1 column', value: '1' },
        { label: '2 columns', value: '2' },
        { label: '3 columns', value: '3' },
      ],
    },
    {
      name: 'cards',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', admin: { width: '25%', description: 'e.g. FR1' } },
            { name: 'title', type: 'text', admin: { width: '75%' } },
          ],
        },
        { name: 'body', type: 'textarea', admin: { description: inlineHelp } },
        {
          name: 'tone',
          type: 'select',
          defaultValue: 'default',
          options: ['default', 'indigo', 'emerald', 'amber', 'rose', 'teal'].map((t) => ({
            label: t,
            value: t,
          })),
        },
      ],
    },
    { name: 'footnote', type: 'textarea', admin: { description: inlineHelp } },
  ],
}
