'use client'

import type { ReactNode } from 'react'
import { Button } from '@heroui/react'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface TopListItem {
  id: string
  label: string
  value: number
  /** Before the label: a status dot, a logo. */
  icon?: ReactNode
  /** Quiet text after the label: the country of an IP. */
  hint?: ReactNode
}

export interface TopListProps extends DomProps {
  'aria-label': string
  items: TopListItem[]
  /** What 100% is; default the sum of the items. Pass the real total when the list is cut. */
  total?: number
  /** Rows shown, highest first; default 5. */
  limit?: number
  /** Makes rows buttons: filter the page by this value. */
  onSelect?: (id: string) => void
  /** The value the page is filtered by. */
  selectedId?: string | null
  /** Labels in the monospace font: paths, IPs, user agents. */
  mono?: boolean
  formatValue?: (v: number) => string
  emptyText?: ReactNode
  className?: string
}

/** Counts how often each value occurs, highest first: the input of a TopList. */
export function countBy<T>(rows: T[], key: (row: T) => string | undefined): TopListItem[] {
  const m = new Map<string, number>()
  for (const r of rows) {
    const k = key(r)
    if (k) m.set(k, (m.get(k) ?? 0) + 1)
  }
  return [...m].map(([id, value]) => ({ id, label: id, value })).sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))
}

/**
 * The most frequent values of one field with their count and share (VictoriaLogs facets, Grafana Logs Drilldown fields,
 * Plausible's top pages). Press a value to filter the page by it.
 */
export function TopList({ 'aria-label': ariaLabel, items, total, limit = 5, onSelect, selectedId, mono, formatValue, emptyText, className, ...rest }: TopListProps) {
  const { t, number } = useKitI18n()
  const all = total ?? items.reduce((a, x) => a + x.value, 0)
  const top = [...items].sort((a, b) => b.value - a.value).slice(0, limit)
  // A selected value stays visible when it is not among the top ones.
  const picked = selectedId ? items.find((x) => x.id === selectedId) : undefined
  if (picked && !top.includes(picked)) top.push(picked)
  const max = Math.max(1, ...top.map((x) => x.value))
  if (!top.length) return <p className={`p-3 text-sm text-muted ${className ?? ''}`}>{emptyText ?? t('widget.empty')}</p>
  return (
    <ol {...rest} aria-label={ariaLabel} className={`flex w-full min-w-0 flex-col gap-0.5 ${className ?? ''}`}>
      {top.map((x) => {
        const on = x.id === selectedId
        const share = all ? x.value / all : 0
        const row = (
          <>
            <span className={`absolute inset-y-0 start-0 rounded-lg ${on ? 'bg-accent-soft' : 'bg-surface-secondary'}`} style={{ width: `${(x.value / max) * 100}%` }} aria-hidden />
            <span className="relative flex min-w-0 flex-1 items-center gap-2 text-start">
              {x.icon}
              <span className={`truncate ${mono ? 'font-mono text-xs' : 'text-sm'}`} title={x.label}>
                {x.label}
              </span>
              {x.hint && <span className="shrink-0 text-xs text-muted">{x.hint}</span>}
            </span>
            <span className="relative shrink-0 text-xs tabular-nums">{formatValue ? formatValue(x.value) : number(x.value)}</span>
            <span className="relative w-10 shrink-0 text-end text-xs text-muted tabular-nums">{number(share, { style: 'percent', maximumFractionDigits: share < 0.1 ? 1 : 0 })}</span>
          </>
        )
        const cls = 'relative flex w-full min-w-0 items-center gap-3 overflow-hidden rounded-lg px-2.5'
        return (
          <li key={x.id} className="min-w-0">
            {onSelect ? (
              <Button variant="ghost" size="sm" aria-pressed={on} onPress={() => onSelect(x.id)} className={`${cls} h-8 font-normal`}>
                {row}
              </Button>
            ) : (
              <div className={`${cls} h-8`}>{row}</div>
            )}
          </li>
        )
      })}
    </ol>
  )
}
