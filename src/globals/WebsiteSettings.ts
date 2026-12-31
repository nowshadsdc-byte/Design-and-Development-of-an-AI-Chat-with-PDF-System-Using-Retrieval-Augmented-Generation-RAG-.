import type { GlobalConfig } from 'payload'
import { revalidateTag } from 'next/cache'

import { isAdmin } from '../access/isAdmin'

export const WebsiteSettings: GlobalConfig = {
  slug: 'website-settings',
  label: 'Website Settings',
  access: {
    read: () => true,
    update: isAdmin,
  },
  admin: { group: 'Settings' },
  fields: [
    {
      name: 'websiteName',
      label: 'Website Name',
      type: 'text',
      required: true,
      defaultValue: 'RAG PDF Intelligence',
    },
    {
      name: 'title',
      label: 'Title',
      type: 'text',
      defaultValue: 'Intelligent Chat-with-PDF System (RAG) | IIT-JU PGDIT Project',
      admin: { description: 'Default browser tab / SEO title' },
    },
    {
      name: 'logo',
      label: 'Logo',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Leave empty to use the built-in document icon' },
    },
    {
      name: 'url',
      label: 'URL',
      type: 'text',
      admin: { description: 'Public website URL, e.g. https://example.com (no trailing slash)' },
    },
    {
      name: 'favicon',
      label: 'Website Favicon',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'PNG / SVG / ICO. Leave empty to use /favicon.ico' },
    },
  ],
  hooks: {
    afterChange: [
      ({ doc, req: { context } }) => {
        if (!context.disableRevalidate) revalidateTag('global_website-settings', 'max')
        return doc
      },
    ],
  },
}
