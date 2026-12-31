import type { Page, Post } from '@/payload-types'

type LinkLike = {
  type?: 'custom' | 'reference' | null
  url?: string | null
  reference?: {
    relationTo: 'pages' | 'posts'
    value: Page | Post | string | number
  } | null
}

/** Turns a Payload `link` field into an href */
export const resolveLinkHref = (link?: LinkLike | null): string | null => {
  if (!link) return null
  if (link.type === 'reference' && typeof link.reference?.value === 'object' && link.reference.value.slug) {
    const slug = link.reference.value.slug
    if (link.reference.relationTo === 'pages') return slug === 'home' ? '/' : `/${slug}`
    return `/${link.reference.relationTo}/${slug}`
  }
  return link.url || null
}
