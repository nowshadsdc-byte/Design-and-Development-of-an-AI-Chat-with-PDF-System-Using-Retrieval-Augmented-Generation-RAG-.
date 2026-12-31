import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import React, { Suspense } from 'react'

import { LoginForm } from '@/components/login-form'
import { getCurrentUser } from '@/utilities/getCurrentUser'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Login' }

export default async function LoginPage() {
  const { user } = await getCurrentUser()
  if (user) redirect('/chat')

  return (
    <div className="relative flex-1 flex w-full items-center justify-center p-6 md:p-10 bg-gradient-to-b from-white via-slate-50 to-slate-100/70">
      <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-35 pointer-events-none" />
      <div className="relative w-full max-w-sm">
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  )
}
