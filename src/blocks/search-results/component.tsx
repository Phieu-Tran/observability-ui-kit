'use client'

import { Fragment, type ReactNode } from 'react'
import { Chip, Link, Skeleton, ToggleButton, ToggleButtonGroup } from '@heroui/react'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface SearchResult {
  id: string
  /** Kind of record; matches a filter id. */
  type: string
  title: string
  href: string
  snippet?: string
  /** Where or when: a path, a date, an owner. */
  meta?: ReactNode
}

export interface SearchResultsProps extends DomProps {
  query: string
  results: SearchResult[]
  /** Filters by kind, shown with counts; "all" is added first. */
  types?: { id: string; label: string }[]
  activeType?: string
  onTypeChange?: (type: string) => void
  isLoading?: boolean
  /** What to suggest when nothing matches. */
  emptyText?: ReactNode
  className?: string
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Wraps every occurrence of the query's words in <mark>. */
export function highlight(text: string, query: string): ReactNode {
  const words = query.trim().split(/\s+/).filter(Boolean)
  if (!words.length) return text
  const re = new RegExp(`(${words.map(escape).join('|')})`, 'gi')
  return text.split(re).map((part, i) =>
    i % 2 ? (
      <mark key={i} className="rounded-sm bg-warning/30 px-0.5 text-foreground">
        {part}
      </mark>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )
}

/** A search results page: count for the query, filters by kind with counts, results with the matching words marked, loading and empty states (Tailwind Plus search results, Algolia-style). */
export function SearchResults({ query, results, types, activeType = 'all', onTypeChange, isLoading, emptyText: emptyTextIn, className, ...rest }: SearchResultsProps) {
  const { t } = useKitI18n()
  const emptyText = emptyTextIn ?? t('results.empty')
  const shown = activeType === 'all' ? results : results.filter((r) => r.type === activeType)
  const label = (id: string) => types?.find((t) => t.id === id)?.label ?? id
  return (
    <div {...rest} className={['flex w-full flex-col gap-4', className].filter(Boolean).join(' ')}>
      <p className="text-sm text-muted" aria-live="polite">
        {isLoading ? t('results.searching') : shown.length === 1 ? t('results.one', { query }) : t('results.count', { count: shown.length, query })}
      </p>
      {types && onTypeChange && (
        <ToggleButtonGroup
          aria-label={t('results.type')}
          size="sm"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={[activeType]}
          onSelectionChange={(k) => {
            const next = [...k][0]
            if (next !== undefined) onTypeChange(String(next))
          }}
          className="max-w-full justify-start self-start overflow-x-auto"
        >
          {[{ id: 'all', label: t('results.all') }, ...types].map((ty, i) => (
            <ToggleButton key={ty.id} id={ty.id}>
              {i > 0 && <ToggleButtonGroup.Separator />}
              {ty.label}
              <span className="ms-1 text-muted tabular-nums">{ty.id === 'all' ? results.length : results.filter((r) => r.type === ty.id).length}</span>
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      )}
      {isLoading ? (
        <ul className="flex flex-col gap-4" aria-hidden>
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex flex-col gap-2">
              <Skeleton className="h-4 w-1/3 rounded-lg" />
              <Skeleton className="h-3 w-2/3 rounded-lg" />
            </li>
          ))}
        </ul>
      ) : shown.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-separator p-8 text-center">
          <p className="font-medium">{t('results.noMatch', { query })}</p>
          <p className="text-sm text-muted">{emptyText}</p>
        </div>
      ) : (
        <ol className="flex flex-col divide-y divide-separator" aria-label={t('results.label')}>
          {shown.map((r) => (
            <li key={r.id} className="flex flex-col gap-1 py-3">
              <div className="flex items-center gap-2">
                <Chip size="sm" variant="soft">
                  {label(r.type)}
                </Chip>
                <Link href={r.href} className="font-medium">
                  {/* One inline box, so the link's flex layout keeps the spaces around marks. */}
                  <span>{highlight(r.title, query)}</span>
                </Link>
              </div>
              {r.snippet && <p className="text-sm text-muted">{highlight(r.snippet, query)}</p>}
              {r.meta && <p className="text-xs text-muted">{r.meta}</p>}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
