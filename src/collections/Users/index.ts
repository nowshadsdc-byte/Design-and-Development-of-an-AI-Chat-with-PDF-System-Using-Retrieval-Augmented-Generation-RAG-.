import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminField, isAdminOrSelf, userIsAdmin } from '../../access/isAdmin'

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    // Only admins can enter the Payload admin panel
    admin: ({ req: { user } }) => userIsAdmin(user),
    // Public registration from the /register page
    create: () => true,
    delete: isAdmin,
    read: isAdminOrSelf,
    update: isAdminOrSelf,
  },
  admin: {
    defaultColumns: ['name', 'email', 'role'],
    useAsTitle: 'name',
  },
  auth: {
    tokenExpiration: 60 * 60 * 24 * 7, // 7 days
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      type: 'select',
      defaultValue: 'user',
      saveToJWT: true,
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'User', value: 'user' },
      ],
      access: {
        // users cannot promote themselves
        create: isAdminField,
        update: isAdminField,
      },
      admin: {
        position: 'sidebar',
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        if (operation !== 'create') return data
        // The very first account (created from /admin) becomes the administrator
        const { totalDocs } = await req.payload.count({ collection: 'users', req })
        if (totalDocs === 0) return { ...data, role: 'admin' }
        // Everyone else keeps the default "user" role; field-level access stops
        // non-admins from setting `role` through the REST/GraphQL APIs.
        return data
      },
    ],
  },
  timestamps: true,
}
