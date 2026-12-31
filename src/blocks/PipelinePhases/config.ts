import type { Block } from 'payload'

import { anchorField } from '../shared'

export const PipelinePhases: Block = {
  slug: 'pipelinePhases',
  interfaceName: 'PipelinePhasesBlock',
  labels: { singular: 'Pipeline Phases', plural: 'Pipeline Phases' },
  fields: [
    anchorField,
    { name: 'eyebrow', type: 'text' },
    { name: 'heading', type: 'text' },
    { name: 'description', type: 'textarea' },
    {
      name: 'phases',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text' },
            { name: 'title', type: 'text', required: true },
            { name: 'tag', type: 'text' },
            {
              name: 'color',
              type: 'select',
              defaultValue: 'indigo',
              options: [
                { label: 'Amber', value: 'amber' },
                { label: 'Indigo', value: 'indigo' },
                { label: 'Teal', value: 'teal' },
              ],
            },
          ],
        },
        {
          name: 'steps',
          type: 'array',
          fields: [
            { name: 'title', type: 'text', required: true },
            { name: 'description', type: 'textarea', admin: { description: 'Supports `code`' } },
          ],
        },
      ],
    },
  ],
}
