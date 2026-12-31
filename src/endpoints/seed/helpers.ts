import type { Page } from '@/payload-types'

export type LayoutBlock = Page['layout'][number]

/** Compact builders for seed data */
export const table = (
  caption: string,
  columns: string[],
  rows: string[][],
  opts: { anchor?: string; background?: 'white' | 'slate'; intro?: string; highlightLast?: boolean } = {},
): LayoutBlock => ({
  blockType: 'dataTable',
  anchor: opts.anchor,
  background: opts.background || 'white',
  caption,
  intro: opts.intro,
  columns: columns.map((label) => ({ label })),
  rows: rows.map((cells, i) => ({
    cells: cells.map((value) => ({ value })),
    highlight: Boolean(opts.highlightLast && i === rows.length - 1),
  })),
})

type Card = { label?: string; title?: string; body?: string; tone?: 'default' | 'indigo' | 'emerald' | 'amber' | 'rose' | 'teal' }

export const section = (o: {
  heading: string
  anchor?: string
  number?: string
  eyebrow?: string
  body?: string
  background?: 'white' | 'slate'
  columns?: '1' | '2' | '3'
  cards?: Card[]
  footnote?: string
}): LayoutBlock => ({
  blockType: 'docSection',
  background: 'white',
  columns: '2',
  ...o,
  cards: o.cards?.map((c) => ({ tone: 'default', ...c })),
})

export const figure = (
  diagram: 'flowchart' | 'architecture' | 'layered' | 'gantt',
  caption: string,
  opts: { anchor?: string; background?: 'white' | 'slate' } = {},
): LayoutBlock => ({
  blockType: 'figure',
  diagram,
  caption,
  anchor: opts.anchor,
  background: opts.background || 'white',
})
