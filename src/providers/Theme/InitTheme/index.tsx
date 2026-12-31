import Script from 'next/script'
import React from 'react'

import { defaultTheme } from '../ThemeSelector/types'

/**
 * The site design (home, chat workspace) is light-only, so the theme is always
 * set to the default light theme before hydration to avoid a flash.
 */
export const InitTheme: React.FC = () => {
  return (
    // eslint-disable-next-line @next/next/no-before-interactive-script-outside-document
    <Script
      dangerouslySetInnerHTML={{
        __html: `document.documentElement.setAttribute('data-theme', '${defaultTheme}');`,
      }}
      id="theme-script"
      strategy="beforeInteractive"
    />
  )
}
