'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Lock } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'

export interface MockupBrowserProps extends DomProps {
  children: ReactNode
  /** Shown in the address bar. */
  url?: string
  className?: string
}

/** A browser window frame for screenshots and live previews on landing and docs pages (Tabler / daisyUI mockup). */
export function MockupBrowser({ children, url = 'acme.io', className, ...rest }: MockupBrowserProps) {
  return (
    <div {...rest} className={`overflow-hidden rounded-2xl border border-separator bg-surface shadow-surface ${className ?? ''}`}>
      <div className="flex items-center gap-3 border-b border-separator bg-surface-secondary px-3 py-2" aria-hidden>
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-danger/70" />
          <span className="size-2.5 rounded-full bg-warning/70" />
          <span className="size-2.5 rounded-full bg-success/70" />
        </span>
        <span className="mx-auto flex max-w-sm min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg bg-surface px-3 py-1 text-xs text-muted">
          <Lock className="size-3 shrink-0" />
          <span className="truncate">{url}</span>
        </span>
        <span className="w-[42px]" />
      </div>
      <div>{children}</div>
    </div>
  )
}

export interface AffixProps {
  children: ReactNode | ((stuck: boolean) => ReactNode)
  /** Distance from the top of the viewport when stuck, in px. */
  offsetTop?: number
  onChange?: (stuck: boolean) => void
  className?: string
  /** Classes added while stuck (e.g. a shadow or background). */
  stuckClassName?: string
}

/**
 * Sticks to the top while you scroll past it (AntD Affix), and knows when it is stuck, so it can gain a
 * shadow or a compact layout. Uses CSS sticky plus a sentinel, so it costs nothing on scroll.
 */
export function Affix({ children, offsetTop = 0, onChange, className, stuckClassName = '' }: AffixProps) {
  const sentinel = useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = useState(false)

  useEffect(() => {
    const el = sentinel.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => {
      const s = !e.isIntersecting && e.boundingClientRect.top < offsetTop
      setStuck(s)
      onChange?.(s)
    }, { rootMargin: `-${offsetTop + 1}px 0px 0px 0px`, threshold: 0 })
    io.observe(el)
    return () => io.disconnect()
  }, [offsetTop, onChange])

  return (
    <>
      <div ref={sentinel} aria-hidden className="h-px" />
      <div data-stuck={stuck || undefined} className={`sticky z-20 transition-shadow ${stuck ? stuckClassName : ''} ${className ?? ''}`} style={{ top: offsetTop }}>
        {typeof children === 'function' ? children(stuck) : children}
      </div>
    </>
  )
}
