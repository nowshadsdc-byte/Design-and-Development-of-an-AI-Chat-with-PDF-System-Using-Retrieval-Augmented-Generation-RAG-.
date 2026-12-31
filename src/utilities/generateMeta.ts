import type { Metadata } from 'next'

import type { Media, Page, Post, Config } from '../payload-types'

import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'
import { getWebsiteSettings } from './getWebsiteSettings'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  const serverUrl = getServerSideURL()

  let url = serverUrl + '/website-template-OG.webp'

  if (image && typeof image === 'object' && 'url' in image) {
    const ogUrl = image.sizes?.og?.url

    url = ogUrl ? serverUrl + ogUrl : serverUrl + image.url
  }

  return url
}

export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | null
}): Promise<Metadata> => {
  const { doc } = args

  const ogImage = getImageURL(doc?.meta?.image)

  const settings = await getWebsiteSettings()
  const isHome = doc?.slug === 'home'
  // Title from the page's SEO tab, suffixed with the Website Settings name
  const title = doc?.meta?.title
    ? isHome || doc.meta.title.includes(settings.websiteName)
      ? doc.meta.title
      : `${doc.meta.title} | ${settings.websiteName}`
    : doc?.title && !isHome
      ? `${doc.title} | ${settings.websiteName}`
      : settings.title

  return {
    description: doc?.meta?.description,
    openGraph: mergeOpenGraph({
      description: doc?.meta?.description || '',
      images: ogImage
        ? [
            {
              url: ogImage,
            },
          ]
        : undefined,
      siteName: settings.websiteName,
      title,
      url: Array.isArray(doc?.slug) ? doc?.slug.join('/') : '/',
    }),
    title: { absolute: title },
  }
}
