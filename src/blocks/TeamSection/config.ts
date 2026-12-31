import type { Block } from 'payload'

import { anchorField, backgroundField } from '../shared'

export const TeamSection: Block = {
  slug: 'teamSection',
  interfaceName: 'TeamSectionBlock',
  labels: { singular: 'Team Section', plural: 'Team Sections' },
  fields: [
    anchorField,
    backgroundField,
    { name: 'eyebrow', type: 'text' },
    { name: 'heading', type: 'text' },
    { name: 'subheading', type: 'text' },
    {
      name: 'members',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'initials', type: 'text', required: true },
            { name: 'name', type: 'text', required: true },
            { name: 'badge', type: 'text', defaultValue: 'Submitted By' },
            {
              name: 'variant',
              type: 'select',
              defaultValue: 'indigo',
              options: [
                { label: 'Student (indigo)', value: 'indigo' },
                { label: 'Student (teal)', value: 'teal' },
                { label: 'Supervisor (dark)', value: 'supervisor' },
              ],
            },
          ],
        },
        {
          name: 'details',
          type: 'array',
          admin: { description: 'Label / value rows, e.g. Student ID → 25320' },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'label', type: 'text', required: true },
                { name: 'value', type: 'text', required: true },
                { name: 'fullWidth', type: 'checkbox', defaultValue: false },
              ],
            },
          ],
        },
      ],
    },
  ],
}
