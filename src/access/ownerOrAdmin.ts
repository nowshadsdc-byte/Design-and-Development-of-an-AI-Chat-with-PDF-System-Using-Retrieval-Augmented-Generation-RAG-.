import type { Access } from 'payload'

import { userIsAdmin } from './isAdmin'

/** Row-level security: admins see everything, users only documents they own */
export const ownerOrAdmin: Access = ({ req: { user } }) => {
  if (!user) return false
  if (userIsAdmin(user)) return true
  return { owner: { equals: user.id } }
}
