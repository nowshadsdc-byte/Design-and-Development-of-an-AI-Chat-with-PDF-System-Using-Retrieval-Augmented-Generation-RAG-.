import Link from 'next/link'
import React from 'react'

import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-28">
        <div className="text-center max-w-md">
          <p className="font-display text-6xl font-extrabold text-indigo-600">404</p>
          <h1 className="mt-3 font-display text-2xl font-bold text-slate-900">Page not found</h1>
          <p className="mt-2 text-slate-600">This page could not be found.</p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center justify-center px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm"
          >
            Go home
          </Link>
        </div>
      </main>
      <Footer />
    </>
  )
}
