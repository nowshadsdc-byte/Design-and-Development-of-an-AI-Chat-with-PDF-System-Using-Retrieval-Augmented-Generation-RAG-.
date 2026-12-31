import configPromise from '@payload-config'
import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'

/** Reads the logged-in Payload user from the request cookies (server components only) */
export async function getCurrentUser() {
  const payload = await getPayload({ config: configPromise })
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })
  return { payload, user }
}
