import React from 'react'

import type { DocSectionBlock as Props } from '@/payload-types'
import { TextLite, renderInline } from '@/components/TextLite'
import { cn } from '@/utilities/ui'

const toneMap: Record<string, string> = {
  default: 'bg-white border-slate-200',
  indigo: 'bg-indigo-50/60 border-indigo-200/80',
  emerald: 'bg-emerald-50/60 border-emerald-200/80',
  amber: 'bg-amber-50/60 border-amber-200/80',
  rose: 'bg-rose-50/60 border-rose-200/80',
  teal: 'bg-teal-50/60 border-teal-200/80',
}

const labelTone: Record<string, string> = {
  default: 'bg-slate-900 text-white',
  indigo: 'bg-indigo-600 text-white',
  emerald: 'bg-emerald-600 text-white',
  amber: 'bg-amber-600 text-white',
  rose: 'bg-rose-600 text-white',
  teal: 'bg-teal-600 text-white',
}

const colsMap: Record<string, string> = {
  '1': 'grid-cols-1',
  '2': 'grid-cols-1 md:grid-cols-2',
  '3': 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
}

export const DocSectionBlock: React.FC<Props> = ({
  anchor,
  background,
  number,
  eyebrow,
  heading,
  body,
  columns,
  cards,
  footnote,
}) => {
  return (
    <section
      id={anchor || undefined}
      className={cn('py-12 sm:py-16 border-b border-slate-200/80 scroll-mt-20', background === 'slate' ? 'bg-slate-50' : 'bg-white')}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          {eyebrow && (
            <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold uppercase tracking-wider mb-3">
              {eyebrow}
            </span>
          )}
          <h2 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight flex items-baseline gap-3">
            {number && <span className="text-indigo-600 tabular-nums">{number}</span>}
            <span>{heading}</span>
          </h2>
        </div>

        <TextLite text={body} className="text-sm sm:text-base" />

        {cards && cards.length > 0 && (
          <div className={cn('grid gap-4 mt-6', colsMap[columns || '2'])}>
            {cards.map((card, i) => {
              const tone = card.tone || 'default'
              return (
                <div key={card.id || i} className={cn('rounded-2xl border p-5 shadow-sm', toneMap[tone])}>
                  {(card.label || card.title) && (
                    <div className="flex items-start gap-2.5 mb-2">
                      {card.label && (
                        <span className={cn('px-2 py-0.5 rounded-md text-[11px] font-bold shrink-0 mt-0.5', labelTone[tone])}>
                          {card.label}
                        </span>
                      )}
                      {card.title && (
                        <h3 className="font-display font-bold text-slate-900 text-sm sm:text-base">{card.title}</h3>
                      )}
                    </div>
                  )}
                  <TextLite text={card.body} className="text-sm" />
                </div>
              )
            })}
          </div>
        )}

        {footnote && <p className="mt-6 text-sm text-slate-500 leading-relaxed">{renderInline(footnote)}</p>}
      </div>
    </section>
  )
}
