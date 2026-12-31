import type { Block } from 'payload'

import { anchorField, backgroundField } from '../shared'

export const Figure: Block = {
  slug: 'figure',
  interfaceName: 'FigureBlock',
  labels: { singular: 'Figure / Diagram', plural: 'Figures / Diagrams' },
  fields: [
    anchorField,
    backgroundField,
    {
      name: 'diagram',
      type: 'select',
      defaultValue: 'none',
      admin: { description: 'Built-in diagram. Choose "Image" to upload your own figure.' },
      options: [
        { label: 'Image (upload)', value: 'none' },
        { label: 'Flowchart (Phase A & B)', value: 'flowchart' },
        { label: 'Simplified architecture', value: 'architecture' },
        { label: 'Layered block diagram', value: 'layered' },
        { label: 'Gantt chart', value: 'gantt' },
      ],
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: { condition: (_, siblingData) => siblingData?.diagram === 'none' },
    },
    { name: 'caption', type: 'text' },
  ],
}
