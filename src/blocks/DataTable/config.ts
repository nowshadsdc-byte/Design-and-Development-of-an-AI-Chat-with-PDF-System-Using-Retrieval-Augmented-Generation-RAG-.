import type { Block } from 'payload'

import { anchorField, backgroundField } from '../shared'

export const DataTable: Block = {
  slug: 'dataTable',
  interfaceName: 'DataTableBlock',
  labels: { singular: 'Data Table', plural: 'Data Tables' },
  fields: [
    anchorField,
    backgroundField,
    { name: 'caption', type: 'text', admin: { description: 'e.g. Table 1. Recommended technology stack' } },
    { name: 'intro', type: 'textarea' },
    {
      name: 'columns',
      type: 'array',
      required: true,
      fields: [{ name: 'label', type: 'text', required: true }],
    },
    {
      name: 'rows',
      type: 'array',
      fields: [
        {
          name: 'cells',
          type: 'array',
          fields: [{ name: 'value', type: 'textarea' }],
        },
        { name: 'highlight', type: 'checkbox', defaultValue: false, admin: { description: 'Bold row (e.g. Total)' } },
      ],
    },
  ],
}
