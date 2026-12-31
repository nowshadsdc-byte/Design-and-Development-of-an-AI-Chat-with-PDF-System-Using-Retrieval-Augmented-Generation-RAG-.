import React from 'react'

import type { TeamSectionBlock as Props } from '@/payload-types'
import { cn } from '@/utilities/ui'

export const TeamSectionBlock: React.FC<Props> = ({
  anchor,
  background,
  eyebrow,
  heading,
  subheading,
  members,
}) => {
  return (
    <section
      id={anchor || undefined}
      className={cn(
        'py-16 sm:py-20 border-b border-slate-200/80 scroll-mt-20',
        background === 'slate' ? 'bg-slate-50' : 'bg-white',
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          {eyebrow && (
            <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold uppercase tracking-wider mb-3">
              {eyebrow}
            </span>
          )}
          {heading && (
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {heading}
            </h2>
          )}
          {subheading && <p className="mt-2 text-slate-600 text-sm sm:text-base">{subheading}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {members?.map((m, i) => {
            const isSupervisor = m.variant === 'supervisor'
            if (isSupervisor) {
              return (
                <div
                  key={m.id || i}
                  className="rounded-2xl border-2 border-slate-900/10 bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-6 sm:p-7 shadow-lg flex flex-col"
                >
                  <div className="flex items-center gap-4 mb-5">
                    <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 text-white font-display font-bold text-lg flex items-center justify-center shrink-0">
                      {m.initials}
                    </div>
                    <div>
                      {m.badge && (
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-semibold uppercase tracking-wide mb-1">
                          {m.badge}
                        </span>
                      )}
                      <h3 className="font-display font-bold text-lg text-white leading-snug">{m.name}</h3>
                    </div>
                  </div>
                  <div className="mt-auto pt-4 border-t border-white/15 space-y-2 text-sm">
                    {m.details?.map((d, j) => (
                      <div key={d.id || j}>
                        <div className="text-xs text-slate-400">{d.label}</div>
                        <div className={cn('font-semibold', j === 0 ? 'text-white' : 'text-slate-200')}>
                          {d.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            }
            return (
              <div
                key={m.id || i}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-7 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-900/5 transition-all duration-200 flex flex-col"
              >
                <div className="flex items-center gap-4 mb-5">
                  <div
                    className={cn(
                      'w-14 h-14 rounded-2xl text-white font-display font-bold text-lg flex items-center justify-center shadow-sm shrink-0',
                      m.variant === 'teal'
                        ? 'bg-gradient-to-br from-teal-600 to-emerald-700'
                        : 'bg-gradient-to-br from-indigo-600 to-blue-700',
                    )}
                  >
                    {m.initials}
                  </div>
                  <div>
                    {m.badge && (
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[11px] font-semibold uppercase tracking-wide mb-1">
                        {m.badge}
                      </span>
                    )}
                    <h3 className="font-display font-bold text-lg text-slate-900 leading-snug">{m.name}</h3>
                  </div>
                </div>
                <div className="mt-auto pt-4 border-t border-slate-200/80 grid grid-cols-2 gap-3 text-sm">
                  {m.details?.map((d, j) => (
                    <div key={d.id || j} className={d.fullWidth ? 'col-span-2' : undefined}>
                      <div className="text-xs text-slate-500">{d.label}</div>
                      <div className="font-semibold text-slate-900">{d.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
