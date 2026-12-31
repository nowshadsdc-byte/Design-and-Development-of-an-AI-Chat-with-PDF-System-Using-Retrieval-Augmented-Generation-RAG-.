import React from 'react'

import type { PageHeaderBlock as Props } from '@/payload-types'

export const PageHeaderBlock: React.FC<Props> = ({ anchor, badge, eyebrow, title, description, facts, links }) => {
  return (
    <section
      id={anchor || undefined}
      className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50 to-slate-100/70 border-b border-slate-200/80"
    >
      <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-35 pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-14 sm:pt-20 sm:pb-16">
        <div className="max-w-4xl mx-auto text-center">
          {badge && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs sm:text-sm font-medium mb-6 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span>{badge}</span>
            </div>
          )}
          {eyebrow && (
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-indigo-600 mb-3">{eyebrow}</p>
          )}
          <h1 className="font-display text-2xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-slate-900 tracking-tight leading-[1.2] mb-5 whitespace-pre-line">
            {title}
          </h1>
          {description && (
            <p className="text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">{description}</p>
          )}
        </div>

        {facts && facts.length > 0 && (
          <div className="mt-10 max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4">
            {facts.map((f, i) => (
              <div key={f.id || i} className="rounded-xl bg-white border border-slate-200 p-4 shadow-sm text-center">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{f.label}</div>
                <div className="mt-1 text-sm font-semibold text-slate-900">{f.value}</div>
              </div>
            ))}
          </div>
        )}

        {links && links.length > 0 && (
          <nav aria-label="On this page" className="mt-8 max-w-5xl mx-auto flex flex-wrap justify-center gap-2">
            {links.map((l, i) => (
              <a
                key={l.id || i}
                href={l.href}
                className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-600 hover:text-indigo-700 hover:border-indigo-300 hover:bg-indigo-50 transition-colors"
              >
                {l.label}
              </a>
            ))}
          </nav>
        )}
      </div>
    </section>
  )
}
