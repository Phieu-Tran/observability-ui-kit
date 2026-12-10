'use client'

import type { ReactNode } from 'react'
import { EmptyState, Separator, Skeleton } from '@heroui/react'
import { tv } from 'tailwind-variants'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface ListItemData {
  id: string
  title: ReactNode
  description?: ReactNode
  /** Leading avatar or icon. */
  avatar?: ReactNode
  /** Right-aligned meta (time, amount, chip). */
  extra?: ReactNode
  /** Action buttons. */
  actions?: ReactNode
}

export interface ListProps extends DomProps {
  items: ListItemData[]
  header?: ReactNode
  footer?: ReactNode
  bordered?: boolean
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  /** Rows shown while loading. */
  loadingRows?: number
  emptyContent?: ReactNode
  'aria-label'?: string
  className?: string
}

const list = tv({
  slots: {
    root: 'flex flex-col',
    head: 'px-4 py-3 text-sm font-semibold',
    row: 'flex items-center gap-3 px-4',
    title: 'truncate text-sm font-medium text-foreground',
    desc: 'truncate text-sm text-muted',
    foot: 'px-4 py-3 text-sm',
  },
  variants: {
    bordered: { true: { root: 'overflow-hidden rounded-xl border border-separator bg-surface' } },
    size: { sm: { row: 'py-2' }, md: { row: 'py-3' }, lg: { row: 'py-4' } },
  },
  defaultVariants: { size: 'md' },
})

/** Generic list of rows with avatar, text, meta and actions (AntD List, Tabler list group). */
export function List({ items, header, footer, bordered, size, loading, loadingRows = 3, emptyContent: emptyContentIn, 'aria-label': ariaLabel, className, ...rest }: ListProps) {
  const { t } = useKitI18n()
  const emptyContent = emptyContentIn ?? t('list.empty')
  const s = list({ bordered, size })
  return (
    <section {...rest} className={s.root({ className })} aria-label={ariaLabel} aria-busy={loading || undefined}>
      {header && (
        <>
          <div className={s.head()}>{header}</div>
          <Separator />
        </>
      )}
      {loading ? (
        <ul>
          {Array.from({ length: loadingRows }, (_, i) => (
            <li key={i} className={s.row()}>
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-3 w-1/3 rounded" />
                <Skeleton className="h-3 w-2/3 rounded" />
              </div>
            </li>
          ))}
        </ul>
      ) : items.length === 0 ? (
        <EmptyState className="py-10 text-sm text-muted">{emptyContent}</EmptyState>
      ) : (
        <ul>
          {items.map((it, i) => (
            <li key={it.id}>
              {i > 0 && <Separator />}
              <div className={s.row()}>
                {it.avatar && <div className="shrink-0">{it.avatar}</div>}
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className={s.title()}>{it.title}</span>
                  {it.description && <span className={s.desc()}>{it.description}</span>}
                </div>
                {it.extra && <div className="shrink-0 text-sm text-muted">{it.extra}</div>}
                {it.actions && <div className="flex shrink-0 gap-1">{it.actions}</div>}
              </div>
            </li>
          ))}
        </ul>
      )}
      {footer && (
        <>
          <Separator />
          <div className={s.foot()}>{footer}</div>
        </>
      )}
    </section>
  )
}
