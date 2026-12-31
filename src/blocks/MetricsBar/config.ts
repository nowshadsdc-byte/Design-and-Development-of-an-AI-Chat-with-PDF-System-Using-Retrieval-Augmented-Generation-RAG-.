import type { Block } from 'payload'

import { anchorField } from '../shared'

export const MetricsBar: Block = {
  slug: 'metricsBar',
  interfaceName: 'MetricsBarBlock',
  labels: { singular: 'Metrics Bar', plural: 'Metrics Bars' },
  fields: [
    anchorField,
    {
      name: 'items',
      type: 'array',
      maxRows: 8,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'value', type: 'text', required: true },
            { name: 'label', type: 'text', required: true },
            {
              name: 'color',
              type: 'select',
              defaultValue: 'indigo',
              options: ['indigo', 'emerald', 'sky', 'amber', 'rose', 'teal'].map((c) => ({
                label: c,
                value: c,
              })),
            },
          ],
        },
      ],
    },
  ],
}
