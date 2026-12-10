'use client'

import type { ReactNode } from 'react'
import { Spinner } from '@heroui/react'
import { tv } from 'tailwind-variants'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface TimelineItem {
  id: string
  title: ReactNode
  description?: ReactNode
  time?: ReactNode
  /** Dot color. */
  color?: 'default' | 'accent' | 'success' | 'warning' | 'danger'
  /** Custom marker (icon or Avatar) instead of the dot. */
  marker?: ReactNode
  /** Extra content under the description (chips, cards). */
  extra?: ReactNode
}

export interface TimelineProps extends DomProps {
  items: TimelineItem[]
  /** left: time above the title · alternate: time on the opposite side (≥ sm). */
  mode?: 'left' | 'alternate'
  /** Trailing "in progress" item with a spinner. */
  pending?: ReactNode
  /** Newest first. */
  reverse?: boolean
  'aria-label'?: string
  className?: string
}

const dot = tv({
  base: 'size-2.5 rounded-full ring-4 ring-background',
  variants: {
    color: { default: 'bg-muted', accent: 'bg-accent', success: 'bg-success', warning: 'bg-warning', danger: 'bg-danger' },
  },
  defaultVariants: { color: 'accent' },
})

/** Vertical sequence of events (AntD Timeline, Tabler timeline / activity). */
export function Timeline({ items, mode = 'left', pending, reverse, 'aria-label': ariaLabelIn, className, ...rest }: TimelineProps) {
  const { t } = useKitI18n()
  const ariaLabel = ariaLabelIn ?? t('timeline.label')
  const list = reverse ? [...items].reverse() : items
  const alt = mode === 'alternate'
  return (
    <ol {...rest} aria-label={ariaLabel} className={`relative flex flex-col ${className ?? ''}`}>
      {list.map((it, i) => (
        <li key={it.id} className={`relative grid gap-x-4 pb-6 last:pb-0 ${alt ? 'grid-cols-[1.5rem_1fr] sm:grid-cols-[1fr_1.5rem_1fr]' : 'grid-cols-[1.5rem_1fr]'}`}>
          {alt && <div className="hidden pt-0.5 text-end text-xs text-muted sm:block">{it.time}</div>}
          <div className="relative flex justify-center">
            {(i < list.length - 1 || pending) && <span className="absolute top-4 bottom-[-1.5rem] w-px bg-separator" aria-hidden />}
            <span className="relative mt-1 flex">{it.marker ?? <span className={dot({ color: it.color })} aria-hidden />}</span>
          </div>
          <div className="flex min-w-0 flex-col gap-0.5">
            {it.time && <span className={`text-xs text-muted ${alt ? 'sm:hidden' : ''}`}>{it.time}</span>}
            <span className="text-sm font-medium">{it.title}</span>
            {it.description && <span className="text-sm text-muted">{it.description}</span>}
            {it.extra && <div className="mt-1">{it.extra}</div>}
          </div>
        </li>
      ))}
      {pending && (
        <li className={`relative grid gap-x-4 ${alt ? 'grid-cols-[1.5rem_1fr] sm:grid-cols-[1fr_1.5rem_1fr]' : 'grid-cols-[1.5rem_1fr]'}`}>
          {alt && <div className="hidden sm:block" />}
          <div className="flex justify-center">
            <Spinner size="sm" />
          </div>
          <span className="text-sm text-muted">{pending}</span>
        </li>
      )}
    </ol>
  )
}
