'use client'

import type { ReactNode } from 'react'
import { Chip, Meter } from '@heroui/react'
import { ArrowDown, ArrowUp } from '@gravity-ui/icons'
import { Sparkline } from '../../../composites/sparkline/component'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

export interface CorrelationInput {
  id: string
  /** Metric name or what it measures: "pg_stat_activity_count". */
  name: string
  /** Where it comes from: "postgres_exporter". */
  source?: string
  data: number[]
  format?: (v: number) => string
}

export interface Correlation extends CorrelationInput {
  /** How unusual the window is next to the baseline before it (0–1, comparable across metrics). */
  score: number
  before: number
  during: number
  /** Relative change of the mean, e.g. 1.4 for +140 %. */
  change: number
}

const mean = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0)
const sd = (v: number[]) => {
  const m = mean(v)
  return Math.sqrt(mean(v.map((x) => (x - m) ** 2)))
}

/**
 * Rank metrics by how much the window [from, to] differs from the baseline just before it, `baseline` times as long
 * (Netdata metric correlations): the shift of the mean in units of the baseline's spread, squashed to 0–1.
 */
export function rankChanges(items: CorrelationInput[], from: number, to: number, baseline = 4): Correlation[] {
  const len = to - from + 1
  const b0 = Math.max(0, from - len * baseline)
  return items
    .map((it) => {
      const base = it.data.slice(b0, from)
      const win = it.data.slice(from, to + 1)
      const before = mean(base.length ? base : it.data.slice(0, from + 1))
      const during = mean(win)
      const noise = Math.max(sd(base), Math.abs(before) * 0.02, 1e-9)
      const z = Math.abs(during - before) / noise
      return { ...it, before, during, change: before ? (during - before) / Math.abs(before) : 0, score: 1 - Math.exp(-z / 4) }
    })
    .sort((a, b) => b.score - a.score)
}

export interface MetricCorrelationsProps extends DomProps {
  items: CorrelationInput[]
  /** The selected window, as point indexes. */
  from: number
  to: number
  /** How many times the window's length the baseline before it covers. */
  baseline?: number
  /** Rows shown; the rest are summed up in one line. */
  limit?: number
  /** Below this score a metric counts as unchanged. */
  threshold?: number
  /** "14:10 – 14:16", said in the heading. */
  windowLabel?: ReactNode
}

/**
 * "What else changed then?": every metric of the host ranked by how much the selected window differs from just
 * before it, with the window drawn on a sparkline. Colour is one hue (a score, not a status).
 */
export function MetricCorrelations({ items, from, to, baseline = 4, limit = 8, threshold = 0.35, windowLabel, ...rest }: MetricCorrelationsProps) {
  const { number, t } = useKitI18n()
  const ranked = rankChanges(items, from, to, baseline)
  const top = ranked.filter((r) => r.score >= threshold).slice(0, limit)
  const unchanged = ranked.length - top.length
  return (
    <section {...rest} className="flex flex-col gap-3" aria-label={t('correlations.label')}>
      <p className="text-sm text-muted">
        {t('correlations.summary', { changed: top.length, total: items.length, window: windowLabel ? t('correlations.in', { window: String(windowLabel) }) : '', baseline })}
      </p>
      <ol className="flex flex-col divide-y divide-separator">
        {top.map((r, i) => {
          const fmt = r.format ?? ((v: number) => number(v, { maximumFractionDigits: v < 10 ? 2 : 0, notation: v >= 10000 ? 'compact' : 'standard' }))
          const up = r.during >= r.before
          return (
            <li key={r.id} className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-2 sm:grid-cols-[1.5rem_minmax(0,1fr)_7rem_12rem_6rem]">
              <span className="text-xs text-muted tabular-nums">{i + 1}</span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-mono text-[13px]">{r.name}</span>
                {r.source && (
                  <Chip size="sm" variant="soft" className="mt-0.5 w-fit text-[11px]">
                    {r.source}
                  </Chip>
                )}
              </span>
              <span className="hidden sm:block">
                <Sparkline data={r.data} width={112} height={28} color={0} highlight={[from, to]} aria-label={`${r.name} over the range`} />
              </span>
              <span className="flex items-center gap-1 text-sm whitespace-nowrap tabular-nums">
                {up ? <ArrowUp className="size-3.5 text-muted" aria-label="up" /> : <ArrowDown className="size-3.5 text-muted" aria-label="down" />}
                {fmt(r.before)} → <span className="font-medium">{fmt(r.during)}</span>
              </span>
              <Meter aria-label={`${r.name} change score`} value={Math.round(r.score * 100)} size="sm" color="accent" className="col-start-2 sm:col-start-auto">
                <Meter.Track>
                  <Meter.Fill />
                </Meter.Track>
              </Meter>
            </li>
          )
        })}
      </ol>
      {unchanged > 0 && <p className="text-xs text-muted">{unchanged === 1 ? t('correlations.restOne') : t('correlations.rest', { count: unchanged })}</p>}
    </section>
  )
}
