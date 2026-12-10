'use client'

import type { ReactNode } from 'react'
import type { DomProps } from '../_dom/dom'

export interface RibbonProps extends DomProps {
  /** The card or tile the ribbon hangs on. */
  children: ReactNode
  /** Ribbon label; nothing renders when empty, so it can wrap every card in a list. */
  text?: ReactNode
  placement?: 'start' | 'end'
  tone?: 'accent' | 'success' | 'warning' | 'danger'
  className?: string
}

/**
 * A ribbon that wraps over the edge of a card (AntD Badge.Ribbon): "Most popular", "New", "Beta".
 * The fold underneath is a darker shade of the same token, so it works in light and dark.
 */
export function Ribbon({ children, text, placement = 'end', tone = 'accent', className, ...rest }: RibbonProps) {
  const end = placement === 'end'
  return (
    <div {...rest} className={`relative ${className ?? ''}`}>
      {children}
      {text ? (
      <div className={`pointer-events-none absolute top-3 z-10 ${end ? '-end-2' : '-start-2'}`}>
        <span
          className="block rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap shadow-sm"
          style={{ background: `var(--${tone})`, color: `var(--${tone}-foreground)`, [end ? 'borderEndEndRadius' : 'borderEndStartRadius']: 0 }}
        >
          {text}
        </span>
        {/* The fold: a small triangle in a darker shade, tucked behind the card edge. */}
        <span
          aria-hidden
          className={`absolute top-full size-2 rtl:-scale-x-100 ${end ? 'end-0' : 'start-0'}`}
          style={{ background: `color-mix(in oklch, var(--${tone}) 60%, black)`, clipPath: end ? 'polygon(0 0, 100% 0, 0 100%)' : 'polygon(0 0, 100% 0, 100% 100%)' }}
        />
      </div>
      ) : null}
    </div>
  )
}
