'use client'

import type { ReactNode } from 'react'
import type { DomProps } from '../_dom/dom'

export interface TextShimmerProps extends DomProps {
  children: ReactNode
  /** Seconds per sweep. */
  duration?: number
  /** Render as a block paragraph instead of an inline span. */
  block?: boolean
  className?: string
}

/**
 * Text with a light sweep across it, for "working on it" states (Loading…, Thinking…, Waiting for logs…).
 * Colours come from the text tokens; with reduced motion it is plain muted text. Pair it with aria-busy on
 * the region that is loading.
 */
export function TextShimmer({ children, duration = 2, block, className, ...rest }: TextShimmerProps) {
  const Tag = block ? 'p' : 'span'
  return (
    <Tag {...rest}
      className={`text-shimmer bg-clip-text text-transparent motion-reduce:animate-none motion-reduce:bg-none motion-reduce:text-muted ${className ?? ''}`}
      style={{
        backgroundImage: 'linear-gradient(90deg, var(--muted) 0%, var(--muted) 40%, var(--foreground) 50%, var(--muted) 60%, var(--muted) 100%)',
        backgroundSize: '200% 100%',
        animationDuration: `${duration}s`,
        ...rest.style,
      }}
    >
      {children}
    </Tag>
  )
}
