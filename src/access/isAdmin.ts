import type { Access, FieldAccess } from 'payload'

type MaybeUser = { role?: string | null } | null | undefined

export const userIsAdmin = (user: MaybeUser): boolean => Boolean(user && user.role === 'admin')

/** Collection/global level: only admins */
export const isAdmin: Access = ({ req: { user } }) => userIsAdmin(user)

/** Field level: only admins */
export const isAdminField: FieldAccess = ({ req: { user } }) => userIsAdmin(user)

/** Admins see everything, other logged-in users only their own user record */
export const isAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (userIsAdmin(user)) return true
  return { id: { equals: user.id } }
}
