import Link from 'next/link'
import React from 'react'

import { getCachedGlobal } from '@/utilities/getGlobals'
import { getWebsiteSettings } from '@/utilities/getWebsiteSettings'
import { resolveLinkHref } from '@/utilities/resolveLink'

export async function Footer() {
  const [footerData, settings] = await Promise.all([
    getCachedGlobal('footer', 1)(),
    getWebsiteSettings(),
  ])

  const navItems = (footerData?.navItems || [])
    .map(({ link }) => ({ label: link?.label, href: resolveLinkHref(link), newTab: link?.newTab }))
    .filter((i) => i.label && i.href)

  return (
    <footer className="mt-auto bg-slate-950 text-slate-400 py-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <Link href="/" className="font-display font-bold text-white text-lg hover:text-indigo-300 transition-colors">
              {settings.websiteName}
            </Link>
            {footerData?.description && <p className="text-sm mt-1 text-slate-400">{footerData.description}</p>}
            {footerData?.address && <p className="text-xs mt-0.5 text-slate-500">{footerData.address}</p>}
          </div>
          <div className="text-sm md:text-right">
            {footerData?.credits && <p className="text-slate-300 font-medium">{footerData.credits}</p>}
            {footerData?.supervisor && <p className="text-xs text-slate-500 mt-1">{footerData.supervisor}</p>}
          </div>
        </div>

        {navItems.length > 0 && (
          <nav className="mt-8 pt-6 border-t border-slate-800 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {navItems.map((item, i) => (
              <Link
                key={i}
                href={item.href!}
                {...(item.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="text-slate-400 hover:text-white transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </footer>
  )
}
