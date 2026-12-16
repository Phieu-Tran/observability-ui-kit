'use client'

import type { ReactNode } from 'react'
import { Dialog, OverlayArrow, Popover, PreviewTrigger, Pressable } from 'react-aria-components'
import { popoverVariants } from '@heroui/styles'
import type { DomProps } from '../_dom/dom'

type Placement = 'top' | 'bottom' | 'start' | 'end' | 'top start' | 'top end' | 'bottom start' | 'bottom end'

export interface HoverCardProps extends DomProps {
  /**
   * What opens the card: a HeroUI Link or Button (anything React Aria can focus), so it keeps its own job (the link
   * still opens the page). Plain text is wrapped in a focusable span with a dotted underline.
   */
  children: ReactNode
  /** The card: use HoverCardBody for the usual avatar / title / details / actions layout. */
  content: ReactNode
  /** Name of the card for screen readers; default: none (give one when the card has no heading). */
  'aria-label'?: string
  placement?: Placement
  /** Gap between the trigger and the card, in px. */
  offset?: number
  /** Wait before opening on hover or keyboard focus (ms). Once one card or tooltip is open, the next opens at once. */
  delay?: number
  /** Wait before closing after the pointer leaves (ms); moving the pointer onto the card keeps it open. */
  closeDelay?: number
  isDisabled?: boolean
  isOpen?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  showArrow?: boolean
  /** Card width (CSS length); default 20rem, never wider than the window. */
  width?: string
  className?: string
}

const styles = popoverVariants()

/**
 * A card of details that opens when the pointer rests on a name, or keyboard focus does (HeroUI Pro Hover Card, GitHub
 * and Slack profile previews): a host's status and load, a person's role and team, without leaving the list. Built on
 * React Aria's PreviewTrigger: it waits a moment before opening, stays open while the pointer travels to it, opens on
 * long press on touch screens, Tab moves into it and Escape closes it. It may hold links and buttons.
 */
export function HoverCard({ children, content, placement = 'top', offset = 8, delay = 600, closeDelay = 200, isDisabled, isOpen, defaultOpen, onOpenChange, showArrow = true, width = '20rem', className, style, ...rest }: HoverCardProps) {
  const trigger =
    typeof children === 'string' || typeof children === 'number' ? (
      <Pressable>
        <span role="button" tabIndex={0} className="cursor-default rounded-sm underline decoration-muted decoration-dotted underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-focus">
          {children}
        </span>
      </Pressable>
    ) : (
      children
    )
  return (
    <PreviewTrigger delay={delay} closeDelay={closeDelay} isDisabled={isDisabled} isOpen={isOpen} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger}
      <Popover placement={placement} offset={offset} className={styles.base()} style={{ width: `min(${width}, calc(100vw - 1.5rem))` }}>
        {showArrow && (
          <OverlayArrow data-slot="popover-overlay-arrow-group">
            <svg data-slot="popover-overlay-arrow" width="12" height="12" viewBox="0 0 12 12" aria-hidden>
              <path d="M0 0C5.48483 8 6.5 8 12 0Z" />
            </svg>
          </OverlayArrow>
        )}
        <Dialog {...rest} style={style} className={[styles.dialog(), 'p-0', className].filter(Boolean).join(' ')}>
          {content}
        </Dialog>
      </Popover>
    </PreviewTrigger>
  )
}

export interface HoverCardBodyProps extends DomProps {
  /** Avatar, logo or icon tile at the start of the header. */
  media?: ReactNode
  title: ReactNode
  /** One line under the title: role and team, IP and OS. */
  subtitle?: ReactNode
  /** A status at the end of the header (StatusDot, Chip). */
  status?: ReactNode
  /** Details: a DescriptionList, meters, logos, a note. */
  children?: ReactNode
  /** Links or buttons at the bottom: "Open host", "Send message". */
  footer?: ReactNode
  className?: string
}

/** The usual inside of a hover card: header (media, title, subtitle, status), details, and actions in a footer. */
export function HoverCardBody({ media, title, subtitle, status, children, footer, className, ...rest }: HoverCardBodyProps) {
  return (
    <div {...rest} className={['flex flex-col', className].filter(Boolean).join(' ')}>
      <div className="flex items-start gap-3 p-4">
        {media && <span className="shrink-0">{media}</span>}
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-medium">{title}</span>
          {subtitle && <span className="truncate text-xs text-muted">{subtitle}</span>}
        </div>
        {status && <span className="shrink-0">{status}</span>}
      </div>
      {children && <div className="flex flex-col gap-3 px-4 pb-4">{children}</div>}
      {footer && <div className="flex flex-wrap items-center gap-2 border-t border-separator px-4 py-3">{footer}</div>}
    </div>
  )
}
