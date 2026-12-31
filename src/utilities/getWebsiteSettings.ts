import type { Media, WebsiteSetting } from '@/payload-types'

import { getCachedGlobal } from './getGlobals'
import { getMediaUrl } from './getMediaUrl'

export const DEFAULT_SITE_NAME = 'RAG PDF Intelligence'
export const DEFAULT_SITE_TITLE = 'Intelligent Chat-with-PDF System (RAG) | IIT-JU PGDIT Project'

export type ResolvedSettings = {
  websiteName: string
  title: string
  url?: string | null
  logoUrl?: string | null
  logoAlt?: string | null
  faviconUrl?: string | null
  faviconType?: string | null
}

const mediaUrl = (m: WebsiteSetting['logo']) =>
  m && typeof m === 'object' ? getMediaUrl((m as Media).url, (m as Media).updatedAt) : null

/** Website Settings global with safe fallbacks (works before the CMS is seeded) */
export async function getWebsiteSettings(): Promise<ResolvedSettings> {
  let settings: WebsiteSetting | null = null
  try {
    settings = await getCachedGlobal('website-settings', 1)()
  } catch {
    settings = null
  }

  const favicon = settings?.favicon && typeof settings.favicon === 'object' ? (settings.favicon as Media) : null
  const logo = settings?.logo && typeof settings.logo === 'object' ? (settings.logo as Media) : null

  return {
    websiteName: settings?.websiteName || DEFAULT_SITE_NAME,
    title: settings?.title || DEFAULT_SITE_TITLE,
    url: settings?.url || null,
    logoUrl: mediaUrl(settings?.logo),
    logoAlt: logo?.alt || settings?.websiteName || DEFAULT_SITE_NAME,
    faviconUrl: mediaUrl(settings?.favicon),
    faviconType: favicon?.mimeType || null,
  }
}
