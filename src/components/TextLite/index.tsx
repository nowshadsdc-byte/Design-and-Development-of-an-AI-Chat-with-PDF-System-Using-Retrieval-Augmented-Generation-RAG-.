import Link from 'next/link'
import React, { Fragment } from 'react'

import { cn } from '@/utilities/ui'

/**
 * Tiny, safe formatter for CMS text fields (no HTML injection):
 * **bold**, *italic*, `code`, [label](url)
 */
const INLINE_PATTERN = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)\s]+\))/g

export type CiteRenderer = (page: number, key: React.Key) => React.ReactNode

const CITE_PATTERN = /(\[p\.\s*\d+\])/g

export function renderInline(text?: string | null, onCite?: CiteRenderer): React.ReactNode {
  if (!text) return null

  // Optional: turn "[p. 4]" tokens into citation badges (chat answers)
  if (onCite) {
    return text.split(CITE_PATTERN).map((seg, i) => {
      const m = seg.match(/^\[p\.\s*(\d+)\]$/)
      if (m) return onCite(Number(m[1]), `cite-${i}`)
      return <Fragment key={i}>{renderInline(seg)}</Fragment>
    })
  }

  const parts = text.split(INLINE_PATTERN)

  return parts.map((part, i) => {
    if (!part) return null
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={i} className="text-xs bg-slate-100 px-1 py-0.5 rounded font-mono">
          {part.slice(1, -1)}
        </code>
      )
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
    if (link) {
      const [, label, href] = link
      const external = /^https?:\/\//.test(href)
      return external ? (
        <a
          key={i}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-indigo-600 hover:text-indigo-800 underline underline-offset-2 break-all"
        >
          {label}
        </a>
      ) : (
        <Link key={i} href={href} className="text-indigo-600 hover:text-indigo-800 underline underline-offset-2">
          {label}
        </Link>
      )
    }
    if (part.length > 2 && part.startsWith('*') && part.endsWith('*')) {
      return <em key={i}>{part.slice(1, -1)}</em>
    }
    return <Fragment key={i}>{part}</Fragment>
  })
}

type BlockNode =
  | { type: 'p'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }

function parse(text: string): BlockNode[] {
  const nodes: BlockNode[] = []
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  let para: string[] = []

  const flushPara = () => {
    if (para.length) nodes.push({ type: 'p', text: para.join(' ') })
    para = []
  }

  for (const raw of lines) {
    const line = raw.trim()
    if (!line) {
      flushPara()
      continue
    }
    if (line.startsWith('### ')) {
      flushPara()
      nodes.push({ type: 'h3', text: line.slice(4) })
      continue
    }
    const bullet = line.match(/^[-•]\s+(.*)$/)
    const numbered = line.match(/^\d+[.)]\s+(.*)$/)
    if (bullet || numbered) {
      flushPara()
      const kind = bullet ? 'ul' : 'ol'
      const item = (bullet || numbered)![1]
      const last = nodes[nodes.length - 1]
      if (last && last.type === kind) last.items.push(item)
      else nodes.push({ type: kind, items: [item] })
      continue
    }
    para.push(line)
  }
  flushPara()
  return nodes
}

/** Paragraphs, bullet / numbered lists and sub-headings from a plain textarea */
export const TextLite: React.FC<{ text?: string | null; className?: string; onCite?: CiteRenderer }> = ({
  text,
  className,
  onCite,
}) => {
  if (!text) return null
  const nodes = parse(text)

  return (
    <div className={cn('space-y-3 text-slate-600 leading-relaxed', className)}>
      {nodes.map((node, i) => {
        switch (node.type) {
          case 'h3':
            return (
              <h3 key={i} className="font-display text-base sm:text-lg font-bold text-slate-900 pt-2">
                {renderInline(node.text, onCite)}
              </h3>
            )
          case 'ul':
            return (
              <ul key={i} className="space-y-2">
                {node.items.map((item, j) => (
                  <li key={j} className="flex items-start gap-2.5">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                    <span>{renderInline(item, onCite)}</span>
                  </li>
                ))}
              </ul>
            )
          case 'ol':
            return (
              <ol key={i} className="space-y-2">
                {node.items.map((item, j) => (
                  <li key={j} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-md bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {j + 1}
                    </span>
                    <span>{renderInline(item, onCite)}</span>
                  </li>
                ))}
              </ol>
            )
          default:
            return <p key={i}>{renderInline(node.text, onCite)}</p>
        }
      })}
    </div>
  )
}
