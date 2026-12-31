import type { Block } from 'payload'

import { anchorField } from '../shared'

export const TechStack: Block = {
  slug: 'techStack',
  interfaceName: 'TechStackBlock',
  labels: { singular: 'Tech Stack', plural: 'Tech Stacks' },
  fields: [
    anchorField,
    { name: 'eyebrow', type: 'text' },
    { name: 'heading', type: 'text' },
    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea' },
      ],
    },
    {
      name: 'providers',
      type: 'group',
      label: 'AI provider panel',
      fields: [
        { name: 'show', type: 'checkbox', defaultValue: true },
        { name: 'eyebrow', type: 'text' },
        { name: 'heading', type: 'text' },
        { name: 'description', type: 'textarea' },
        {
          name: 'items',
          type: 'array',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'name', type: 'text', required: true },
                { name: 'badge', type: 'text' },
                {
                  name: 'variant',
                  type: 'select',
                  defaultValue: 'default',
                  options: [
                    { label: 'Default (emerald badge)', value: 'default' },
                    { label: 'Highlighted (indigo)', value: 'highlight' },
                    { label: 'Default (amber badge)', value: 'amber' },
                  ],
                },
              ],
            },
            { name: 'description', type: 'textarea' },
            { name: 'tradeoff', type: 'text' },
          ],
        },
      ],
    },
  ],
}
