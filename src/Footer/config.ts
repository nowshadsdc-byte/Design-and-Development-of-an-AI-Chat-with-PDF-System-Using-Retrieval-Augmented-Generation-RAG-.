import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { isAdmin } from '@/access/isAdmin'
import { revalidateFooter } from './hooks/revalidateFooter'

export const Footer: GlobalConfig = {
  slug: 'footer',
  access: {
    read: () => true,
    update: isAdmin,
  },
  fields: [
    {
      name: 'description',
      type: 'text',
      defaultValue: 'Institute of Information Technology (IIT-JU), Jahangirnagar University',
    },
    {
      name: 'address',
      type: 'text',
      defaultValue: 'Savar, Dhaka-1342, Bangladesh • PGDIT Batch 28, Fall 2025',
    },
    {
      name: 'credits',
      type: 'text',
      defaultValue: 'Developed by Sirajul Salekin Nowshad & Joyanta Biswas',
    },
    {
      name: 'supervisor',
      type: 'text',
      defaultValue: 'Supervised by Prof. Fahima Tabassum • IIT, Jahangirnagar University',
    },
    {
      name: 'navItems',
      type: 'array',
      fields: [
        link({
          appearances: false,
        }),
      ],
      maxRows: 8,
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: '@/Footer/RowLabel#RowLabel',
        },
      },
    },
  ],
  hooks: {
    afterChange: [revalidateFooter],
  },
}
