import React from 'react'

import { Header } from '@/Header/Component'

/** Full-height app workspace (chat): Payload Header only, no footer */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-dvh flex flex-col overflow-hidden">
      <Header variant="app" />
      <div className="flex-1 min-h-0 flex flex-col">{children}</div>
    </div>
  )
}
