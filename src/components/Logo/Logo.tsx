import clsx from 'clsx'
import React from 'react'

import { DocIcon } from '@/components/Icons'

interface Props {
  className?: string
  loading?: 'lazy' | 'eager'
  priority?: 'auto' | 'high' | 'low'
  /** Uploaded logo from Website Settings; falls back to the built-in icon */
  src?: string | null
  alt?: string | null
  size?: 'sm' | 'md'
}

export const Logo = (props: Props) => {
  const { loading = 'lazy', priority = 'low', className, src, alt, size = 'md' } = props
  const box = size === 'sm' ? 'w-8 h-8 sm:w-9 sm:h-9' : 'w-10 h-10'

  if (src) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        alt={alt || 'Logo'}
        loading={loading}
        fetchPriority={priority}
        decoding="async"
        className={clsx(box, 'rounded-xl object-contain shrink-0', className)}
        src={src}
      />
    )
  }

  return (
    <div
      className={clsx(
        box,
        'rounded-xl bg-gradient-to-br from-indigo-600 to-slate-900 flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow shrink-0',
        className,
      )}
    >
      <DocIcon className="w-5 h-5 text-white" />
    </div>
  )
}
