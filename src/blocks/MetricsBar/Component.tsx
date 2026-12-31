import React from 'react'

import type { MetricsBarBlock as Props } from '@/payload-types'

const colorMap: Record<string, string> = {
  indigo: 'text-indigo-400',
  emerald: 'text-emerald-400',
  sky: 'text-sky-400',
  amber: 'text-amber-400',
  rose: 'text-rose-400',
  teal: 'text-teal-400',
}

export const MetricsBarBlock: React.FC<Props> = ({ anchor, items }) => {
  if (!items?.length) return null
  return (
    <section id={anchor || undefined} className="bg-slate-900 text-white border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center">
          {items.map((item, i) => (
            <div key={item.id || i} className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60">
              <div
                className={`font-display text-2xl sm:text-3xl font-extrabold ${colorMap[item.color || 'indigo']}`}
              >
                {item.value}
              </div>
              <div className="mt-1 text-xs sm:text-sm font-medium text-slate-300">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
