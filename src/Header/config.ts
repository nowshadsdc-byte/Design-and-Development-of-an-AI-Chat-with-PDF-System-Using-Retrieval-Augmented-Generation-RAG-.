import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'
import { isAdmin } from '@/access/isAdmin'
import { revalidateHeader } from './hooks/revalidateHeader'

export const Header: GlobalConfig = {
  slug: 'header',
  access: {
    read: () => true,
    update: isAdmin,
  },
  fields: [
    {
      name: 'subtitle',
      type: 'text',
      defaultValue: 'IIT-JU • PGDIT Project',
      admin: { description: 'Small text shown under the website name' },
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
          RowLabel: '@/Header/RowLabel#RowLabel',
        },
      },
    },
    {
      type: 'row',
      fields: [
        { name: 'loginLabel', type: 'text', defaultValue: 'Login' },
        { name: 'registerLabel', type: 'text', defaultValue: 'Register' },
        { name: 'chatLabel', type: 'text', defaultValue: 'Open Chat' },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateHeader],
  },
}
