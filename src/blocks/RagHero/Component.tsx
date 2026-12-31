import Link from 'next/link'
import React from 'react'

import type { RagHeroBlock as Props } from '@/payload-types'
import { ArrowRightIcon, LayersIcon } from '@/components/Icons'
import { renderInline } from '@/components/TextLite'

export const RagHeroBlock: React.FC<Props> = ({
  anchor,
  badge,
  titleBefore,
  titleHighlight,
  titleAfter,
  description,
  primaryCta,
  secondaryCta,
  preview,
}) => {
  return (
    <section
      id={anchor || undefined}
      className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50 to-slate-100/70 border-b border-slate-200/80"
    >
      <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-35 pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24">
        <div className="max-w-4xl mx-auto text-center">
          {badge && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs sm:text-sm font-medium mb-6 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span>{badge}</span>
            </div>
          )}

          <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold text-slate-900 tracking-tight leading-[1.15] mb-6">
            {titleBefore}{' '}
            {titleHighlight && (
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-600">
                {titleHighlight}
              </span>
            )}{' '}
            {titleAfter}
          </h1>

          {description && (
            <p className="text-base sm:text-lg lg:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed mb-8">
              {description}
            </p>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {primaryCta?.label && primaryCta?.url && (
              <Link
                href={primaryCta.url}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm sm:text-base shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 transition-all duration-200"
              >
                <span>{primaryCta.label}</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            )}
            {secondaryCta?.label && secondaryCta?.url && (
              <Link
                href={secondaryCta.url}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-semibold text-sm sm:text-base shadow-sm transition-all duration-200"
              >
                <LayersIcon className="w-4 h-4 text-slate-500" />
                <span>{secondaryCta.label}</span>
              </Link>
            )}
          </div>
        </div>

        {preview?.show !== false && preview?.question && (
          <div className="mt-14 max-w-4xl mx-auto rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/5 overflow-hidden">
            <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-slate-900 text-slate-300 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <span className="ml-2 font-mono text-slate-400">{preview.fileLabel}</span>
              </div>
              {preview.statusLabel && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  {preview.statusLabel}
                </span>
              )}
            </div>
            <div className="p-5 sm:p-6 space-y-4 bg-slate-50/60">
              <div className="flex justify-end">
                <div className="max-w-lg rounded-2xl rounded-tr-sm bg-indigo-600 text-white px-4 py-3 text-sm shadow-sm text-left">
                  {preview.question}
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0 text-xs font-bold">
                  AI
                </div>
                <div className="flex-1 rounded-2xl rounded-tl-sm bg-white border border-slate-200 px-4 py-3.5 text-sm text-slate-700 shadow-sm space-y-2.5 text-left">
                  <p className="leading-relaxed">{renderInline(preview.answer)}</p>
                  {preview.sources && preview.sources.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-xs font-medium text-slate-500">Sources:</span>
                      {preview.sources.map((s, i) => (
                        <span
                          key={s.id || i}
                          className={
                            s.color === 'teal'
                              ? 'inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-teal-50 text-teal-700 border border-teal-200/70 text-xs font-semibold'
                              : 'inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-xs font-semibold'
                          }
                        >
                          📄 {s.label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
