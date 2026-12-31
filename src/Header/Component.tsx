import React from 'react'

import { HeaderClient } from './Component.client'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { getWebsiteSettings } from '@/utilities/getWebsiteSettings'
import { resolveLinkHref } from '@/utilities/resolveLink'

export async function Header({ variant = 'site' }: { variant?: 'site' | 'app' }) {
  const [headerData, settings] = await Promise.all([
    getCachedGlobal('header', 1)(),
    getWebsiteSettings(),
  ])

  const navItems = (headerData?.navItems || [])
    .map(({ link }) => ({
      label: link?.label || '',
      href: resolveLinkHref(link) || '',
      newTab: Boolean(link?.newTab),
    }))
    .filter((item) => item.label && item.href)

  return (
    <HeaderClient
      variant={variant}
      siteName={settings.websiteName}
      subtitle={headerData?.subtitle || ''}
      logoUrl={settings.logoUrl}
      logoAlt={settings.logoAlt}
      navItems={navItems}
      labels={{
        login: headerData?.loginLabel || 'Login',
        register: headerData?.registerLabel || 'Register',
        chat: headerData?.chatLabel || 'Open Chat',
      }}
    />
  )
}
