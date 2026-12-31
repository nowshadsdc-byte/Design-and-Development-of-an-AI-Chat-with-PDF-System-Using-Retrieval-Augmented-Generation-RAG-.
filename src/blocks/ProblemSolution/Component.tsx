import React from 'react'

import type { ProblemSolutionBlock as Props } from '@/payload-types'
import { CheckCircleIcon, WarningIcon } from '@/components/Icons'
import { renderInline } from '@/components/TextLite'

export const ProblemSolutionBlock: React.FC<Props> = ({ anchor, eyebrow, heading, problem, solution }) => {
  return (
    <section
      id={anchor || undefined}
      className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200/80 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          {eyebrow && (
            <span className="inline-block px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-semibold uppercase tracking-wider mb-3">
              {eyebrow}
            </span>
          )}
          {heading && (
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {heading}
            </h2>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="rounded-2xl bg-white border border-rose-200/70 p-7 sm:p-8 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-5">
              <WarningIcon className="w-6 h-6" />
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900 mb-3">{problem?.title}</h3>
            {problem?.intro && <p className="text-slate-600 leading-relaxed mb-4">{renderInline(problem.intro)}</p>}
            <ul className="space-y-2.5 text-sm text-slate-700">
              {problem?.bullets?.map((b, i) => (
                <li key={b.id || i} className="flex items-start gap-2.5">
                  <span className="text-rose-500 font-bold mt-0.5">✕</span>
                  <span>{renderInline(b.text)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-white border border-emerald-200/80 p-7 sm:p-8 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5">
              <CheckCircleIcon className="w-6 h-6" />
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900 mb-3">{solution?.title}</h3>
            {solution?.intro && (
              <p className="text-slate-600 leading-relaxed mb-4">{renderInline(solution.intro)}</p>
            )}
            <ul className="space-y-2.5 text-sm text-slate-700">
              {solution?.bullets?.map((b, i) => (
                <li key={b.id || i} className="flex items-start gap-2.5">
                  <span className="text-emerald-600 font-bold mt-0.5">✓</span>
                  <span>{renderInline(b.text)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
