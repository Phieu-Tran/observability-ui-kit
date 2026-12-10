'use client'

import { Button } from '@heroui/react'
import { Funnel } from '@gravity-ui/icons'
import { Sparkline } from '../../../composites/sparkline/component'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

export interface BreakdownItem {
  /** The label value: a service, region, status code. */
  value: string
  data: number[]
  /** Fixed categorical slot (0–7), so the value keeps its colour across charts. */
  slot?: number
}

export interface BreakdownGridProps extends DomProps {
  /** The label the values belong to, e.g. "service". */
  label: string
  items: BreakdownItem[]
  /** Writes the headline number of each tile (the last point by default). */
  formatValue?: (v: number) => string
  /** "latest" (default), "avg" or "max" of each series for the headline and the sort. */
  summary?: 'latest' | 'avg' | 'max'
  /** Adds a filter button to each tile. */
  onFilter?: (value: string) => void
  className?: string
}

const pick = (d: number[], s: BreakdownGridProps['summary']) => (s === 'max' ? Math.max(...d) : s === 'avg' ? d.reduce((a, b) => a + b, 0) / (d.length || 1) : (d[d.length - 1] ?? 0))

/**
 * One metric split by every value of a label, as small multiples sorted highest first (Grafana Metrics Drilldown,
 * "queryless"): see which service or region moves without writing a query, then filter to it.
 */
export function BreakdownGrid({ label, items, formatValue: formatProp, summary = 'latest', onFilter, className, ...rest }: BreakdownGridProps) {
  const { number, t } = useKitI18n()
  const formatValue = formatProp ?? ((v: number) => number(v, { maximumFractionDigits: 1 }))
  const sorted = [...items].sort((a, b) => pick(b.data, summary) - pick(a.data, summary))
  return (
    <ul {...rest} className={['grid gap-3 sm:grid-cols-2 xl:grid-cols-4', className].filter(Boolean).join(' ')} aria-label={t('breakdown.by', { name: label })}>
      {sorted.map((it, i) => {
        const v = pick(it.data, summary)
        return (
          <li key={it.value} className="flex flex-col gap-2 rounded-2xl bg-surface-secondary p-3">
            <div className="flex items-start justify-between gap-2">
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-mono text-[13px]">{it.value}</span>
                <span className="text-lg font-semibold tabular-nums">{formatValue(v)}</span>
              </span>
              {onFilter && (
                <Button isIconOnly size="sm" variant="ghost" aria-label={t('breakdown.filter', { name: label, value: it.value })} onPress={() => onFilter(it.value)}>
                  <Funnel />
                </Button>
              )}
            </div>
            <Sparkline data={it.data} type="area" color={it.slot ?? i} width="100%" height={40} aria-label={`${label} ${it.value}: ${summary} ${formatValue(v)}`} />
          </li>
        )
      })}
    </ul>
  )
}
