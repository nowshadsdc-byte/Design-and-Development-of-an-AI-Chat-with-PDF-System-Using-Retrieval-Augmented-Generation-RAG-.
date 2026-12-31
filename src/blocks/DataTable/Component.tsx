import React from 'react'

import type { DataTableBlock as Props } from '@/payload-types'
import { renderInline } from '@/components/TextLite'
import { cn } from '@/utilities/ui'

export const DataTableBlock: React.FC<Props> = ({ anchor, background, caption, intro, columns, rows }) => {
  return (
    <section
      id={anchor || undefined}
      className={cn('py-10 sm:py-12 border-b border-slate-200/80 scroll-mt-20', background === 'slate' ? 'bg-slate-50' : 'bg-white')}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {caption && (
          <p className="text-center text-sm italic text-slate-500 mb-3 font-medium">{caption}</p>
        )}
        {intro && <p className="text-sm sm:text-base text-slate-600 mb-4 leading-relaxed">{renderInline(intro)}</p>}
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="bg-indigo-50/80 border-b border-indigo-100">
                {columns?.map((c, i) => (
                  <th key={c.id || i} className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-indigo-800 whitespace-nowrap">
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows?.map((row, i) => (
                <tr key={row.id || i} className={cn('hover:bg-slate-50/80 transition-colors', row.highlight && 'bg-slate-50 font-semibold text-slate-900')}>
                  {row.cells?.map((cell, j) => (
                    <td
                      key={cell.id || j}
                      className={cn(
                        'px-4 py-3 align-top text-slate-700 leading-relaxed',
                        j === 0 && 'font-semibold text-slate-900',
                        row.highlight && 'text-slate-900',
                      )}
                    >
                      {renderInline(cell.value)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
