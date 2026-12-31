import React from 'react'

import type { TechStackBlock as Props } from '@/payload-types'

const providerStyles = {
  default: {
    card: 'rounded-2xl bg-slate-800/80 border border-slate-700 p-6 flex flex-col',
    badge: 'px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold whitespace-nowrap',
    desc: 'text-sm text-slate-300 mb-4 flex-1',
    trade: 'text-xs text-slate-400 pt-3 border-t border-slate-700',
  },
  highlight: {
    card: 'rounded-2xl bg-indigo-950/80 border border-indigo-500/50 p-6 flex flex-col',
    badge: 'px-2.5 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200 text-[11px] font-semibold whitespace-nowrap',
    desc: 'text-sm text-slate-200 mb-4 flex-1',
    trade: 'text-xs text-indigo-300/80 pt-3 border-t border-indigo-500/30',
  },
  amber: {
    card: 'rounded-2xl bg-slate-800/80 border border-slate-700 p-6 flex flex-col',
    badge: 'px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-semibold whitespace-nowrap',
    desc: 'text-sm text-slate-300 mb-4 flex-1',
    trade: 'text-xs text-slate-400 pt-3 border-t border-slate-700',
  },
}

export const TechStackBlock: React.FC<Props> = ({ anchor, eyebrow, heading, items, providers }) => {
  return (
    <section id={anchor || undefined} className="py-16 sm:py-20 bg-slate-50 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          {eyebrow && (
            <span className="inline-block px-3 py-1 rounded-full bg-slate-200 text-slate-700 text-xs font-semibold uppercase tracking-wider mb-3">
              {eyebrow}
            </span>
          )}
          {heading && (
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">{heading}</h2>
          )}
        </div>

        {items && items.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-14">
            {items.map((item, i) => (
              <div key={item.id || i} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <h3 className="font-display font-bold text-slate-900 mb-1.5">{item.title}</h3>
                <p className="text-sm text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        )}

        {providers?.show !== false && providers?.items && providers.items.length > 0 && (
          <div className="rounded-3xl bg-slate-900 p-7 sm:p-10 text-white shadow-xl">
            <div className="max-w-2xl mb-8">
              {providers.eyebrow && (
                <span className="inline-block px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 text-xs font-semibold uppercase tracking-wider mb-3">
                  {providers.eyebrow}
                </span>
              )}
              {providers.heading && (
                <h3 className="font-display text-xl sm:text-2xl font-bold">{providers.heading}</h3>
              )}
              {providers.description && (
                <p className="mt-2 text-slate-300 text-sm sm:text-base">{providers.description}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {providers.items.map((p, i) => {
                const s = providerStyles[(p.variant as keyof typeof providerStyles) || 'default'] || providerStyles.default
                return (
                  <div key={p.id || i} className={s.card}>
                    <div className="flex items-center justify-between mb-3 gap-2">
                      <h4 className="font-display font-bold text-lg text-white">{p.name}</h4>
                      {p.badge && <span className={s.badge}>{p.badge}</span>}
                    </div>
                    <p className={s.desc}>{p.description}</p>
                    {p.tradeoff && <div className={s.trade}>{p.tradeoff}</div>}
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
