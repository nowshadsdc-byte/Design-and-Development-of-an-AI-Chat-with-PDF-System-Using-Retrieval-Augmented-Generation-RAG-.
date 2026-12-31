import React from 'react'

import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'

/** Public website pages: Payload Header + page + Payload Footer */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="flex-1 flex flex-col">{children}</main>
      <Footer />
    </>
  )
}
