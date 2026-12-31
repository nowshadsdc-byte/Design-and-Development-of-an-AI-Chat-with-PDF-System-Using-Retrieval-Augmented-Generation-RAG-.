import type { Block, Field } from 'payload'

import { anchorField } from '../shared'

const card = (name: string, label: string): Field => ({
  name,
  label,
  type: 'group',
  fields: [
    { name: 'title', type: 'text' },
    { name: 'intro', type: 'textarea', admin: { description: 'Supports **bold**' } },
    {
      name: 'bullets',
      type: 'array',
      fields: [{ name: 'text', type: 'textarea', required: true }],
    },
  ],
})

export const ProblemSolution: Block = {
  slug: 'problemSolution',
  interfaceName: 'ProblemSolutionBlock',
  labels: { singular: 'Problem / Solution', plural: 'Problem / Solution' },
  fields: [
    anchorField,
    { name: 'eyebrow', type: 'text' },
    { name: 'heading', type: 'text' },
    card('problem', 'Problem card'),
    card('solution', 'Solution card'),
  ],
}
