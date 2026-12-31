import type { Field } from 'payload'

/** Optional HTML id so header links like /#team can scroll to the block */
export const anchorField: Field = {
  name: 'anchor',
  type: 'text',
  admin: { description: 'Optional section id used for in-page links, e.g. "team" for /#team' },
}

export const backgroundField: Field = {
  name: 'background',
  type: 'select',
  defaultValue: 'white',
  options: [
    { label: 'White', value: 'white' },
    { label: 'Slate (light grey)', value: 'slate' },
  ],
}

export const inlineHelp =
  'Supports **bold**, *italic*, `code` and [links](/url). Blank line = new paragraph, "- " = bullet, "1. " = numbered list, "### " = sub-heading.'

export const simpleLink = (name: string, label: string): Field => ({
  name,
  label,
  type: 'group',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', type: 'text', admin: { width: '50%' } },
        { name: 'url', type: 'text', admin: { width: '50%' } },
      ],
    },
  ],
})
