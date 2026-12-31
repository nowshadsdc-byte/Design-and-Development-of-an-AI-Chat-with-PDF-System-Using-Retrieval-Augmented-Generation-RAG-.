import Link from 'next/link'
import React from 'react'

import type { CtaBannerBlock as Props } from '@/payload-types'

export const CtaBannerBlock: React.FC<Props> = ({ anchor, heading, description, buttons }) => {
  return (
    <section id={anchor || undefined} className="py-16 sm:py-20 bg-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-indigo-950 p-8 sm:p-12 text-center text-white shadow-xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">{heading}</h2>
          {description && <p className="mt-3 text-slate-300 max-w-2xl mx-auto">{description}</p>}
          {buttons && buttons.length > 0 && (
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              {buttons.map((b, i) => (
                <Link
                  key={b.id || i}
                  href={b.url}
                  className={
                    b.style === 'secondary'
                      ? 'w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm transition-colors'
                      : 'w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition-colors'
                  }
                >
                  {b.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
