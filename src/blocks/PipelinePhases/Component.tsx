import React from 'react'

import type { PipelinePhasesBlock as Props } from '@/payload-types'
import { renderInline } from '@/components/TextLite'

const tones = {
  amber: {
    wrap: 'rounded-2xl border border-amber-200/80 bg-amber-50/40 p-6 sm:p-8',
    label: 'text-xs font-bold uppercase tracking-wider text-amber-700',
    tag: 'px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold',
    step: 'flex gap-4 p-4 rounded-xl bg-white border border-amber-100 shadow-sm',
    num: 'w-8 h-8 rounded-lg bg-amber-600 text-white font-bold text-sm flex items-center justify-center shrink-0',
  },
  indigo: {
    wrap: 'rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-6 sm:p-8',
    label: 'text-xs font-bold uppercase tracking-wider text-indigo-700',
    tag: 'px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-semibold',
    step: 'flex gap-4 p-4 rounded-xl bg-white border border-indigo-100 shadow-sm',
    num: 'w-8 h-8 rounded-lg bg-indigo-600 text-white font-bold text-sm flex items-center justify-center shrink-0',
  },
  teal: {
    wrap: 'rounded-2xl border border-teal-200/80 bg-teal-50/40 p-6 sm:p-8',
    label: 'text-xs font-bold uppercase tracking-wider text-teal-700',
    tag: 'px-3 py-1 rounded-full bg-teal-100 text-teal-800 text-xs font-semibold',
    step: 'flex gap-4 p-4 rounded-xl bg-white border border-teal-100 shadow-sm',
    num: 'w-8 h-8 rounded-lg bg-teal-600 text-white font-bold text-sm flex items-center justify-center shrink-0',
  },
}

export const PipelinePhasesBlock: React.FC<Props> = ({ anchor, eyebrow, heading, description, phases }) => {
  return (
    <section id={anchor || undefined} className="py-16 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          {eyebrow && (
            <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold uppercase tracking-wider mb-3">
              {eyebrow}
            </span>
          )}
          {heading && (
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">{heading}</h2>
          )}
          {description && <p className="mt-3 text-slate-600 text-sm sm:text-base">{description}</p>}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
          {phases?.map((phase, i) => {
            const t = tones[(phase.color as keyof typeof tones) || 'indigo'] || tones.indigo
            return (
              <div key={phase.id || i} className={t.wrap}>
                <div className="flex items-center justify-between mb-6 gap-3">
                  <div>
                    {phase.label && <span className={t.label}>{phase.label}</span>}
                    <h3 className="font-display text-xl font-bold text-slate-900">{phase.title}</h3>
                  </div>
                  {phase.tag && <span className={t.tag}>{phase.tag}</span>}
                </div>
                <div className="space-y-4">
                  {phase.steps?.map((step, j) => (
                    <div key={step.id || j} className={t.step}>
                      <div className={t.num}>{j + 1}</div>
                      <div>
                        <h4 className="font-semibold text-slate-900 text-sm">{step.title}</h4>
                        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{renderInline(step.description)}</p>
                      </div>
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
