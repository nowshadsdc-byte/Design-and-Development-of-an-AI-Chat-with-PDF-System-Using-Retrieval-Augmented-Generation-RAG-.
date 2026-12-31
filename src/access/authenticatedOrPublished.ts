import type { Access } from 'payload'

import { userIsAdmin } from './isAdmin'

/** Admins can read drafts; everyone else only sees published documents */
export const authenticatedOrPublished: Access = ({ req: { user } }) => {
  if (userIsAdmin(user)) {
    return true
  }

  return {
    _status: {
      equals: 'published',
    },
  }
}
