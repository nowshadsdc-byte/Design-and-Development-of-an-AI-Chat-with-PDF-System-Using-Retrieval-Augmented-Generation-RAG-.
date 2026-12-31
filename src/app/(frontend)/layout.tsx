import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { Inter, Plus_Jakarta_Sans } from 'next/font/google'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { Providers } from '@/providers'
import { InitTheme } from '@/providers/Theme/InitTheme'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getWebsiteSettings } from '@/utilities/getWebsiteSettings'
import { draftMode } from 'next/headers'

import './globals.css'
import { getServerSideURL } from '@/utilities/getURL'

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-jakarta',
})

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled } = await draftMode()

  return (
    <html
      className={cn(inter.variable, jakarta.variable)}
      data-theme="light"
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <InitTheme />
      </head>
      <body className="bg-slate-50 text-slate-900 font-sans antialiased selection:bg-indigo-100 selection:text-indigo-900">
        <Providers>
          <AdminBar
            adminBarProps={{
              preview: isEnabled,
            }}
          />
          {children}
        </Providers>
      </body>
    </html>
  )
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getWebsiteSettings()

  let metadataBase: URL
  try {
    metadataBase = new URL(settings.url || getServerSideURL())
  } catch {
    metadataBase = new URL(getServerSideURL())
  }

  return {
    metadataBase,
    title: {
      default: settings.title,
      template: `%s | ${settings.websiteName}`,
    },
    applicationName: settings.websiteName,
    icons: settings.faviconUrl
      ? { icon: [{ url: settings.faviconUrl, ...(settings.faviconType ? { type: settings.faviconType } : {}) }] }
      : {
          icon: [
            { url: '/favicon.ico', sizes: '32x32' },
            { url: '/favicon.svg', type: 'image/svg+xml' },
          ],
        },
    openGraph: mergeOpenGraph({ siteName: settings.websiteName, title: settings.title }),
    twitter: {
      card: 'summary_large_image',
    },
  }
}
