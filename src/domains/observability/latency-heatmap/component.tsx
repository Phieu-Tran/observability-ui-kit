'use client'

import { useState, type ReactNode } from 'react'
import { ChartFrame } from '../../../composites/_chart/core'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

export interface LatencyHeatmapProps extends DomProps {
  /** Time labels, one per column (oldest first). */
  columns: string[]
  /** Latency bucket labels from fastest to slowest, e.g. ["<50ms", "50–100ms", …]. */
  buckets: string[]
  /** counts[column][bucket] = number of requests. */
  counts: number[][]
  title?: ReactNode
  description?: ReactNode
  /** Cell height in px. */
  cellHeight?: number
  /** Show every Nth column label. */
  labelEvery?: number
  formatCount?: (n: number) => string
  /** A box of columns × buckets, drawn by dragging across the cells (Honeycomb BubbleUp). */
  selection?: HeatmapSelection | null
  onSelectionChange?: (selection: HeatmapSelection | null) => void
}

/** Column and bucket indexes, inclusive. */
export interface HeatmapSelection {
  from: number
  to: number
  minBucket: number
  maxBucket: number
}

const norm = (a: { c: number; b: number }, z: { c: number; b: number }): HeatmapSelection => ({ from: Math.min(a.c, z.c), to: Math.max(a.c, z.c), minBucket: Math.min(a.b, z.b), maxBucket: Math.max(a.b, z.b) })

/** Sequential colour from one hue: the surface at zero, the full accent at the max (square-root scale, sRGB mix so it stays blue). */
const shade = (n: number, max: number) => (n <= 0 ? 'var(--default)' : `color-mix(in srgb, var(--accent) ${Math.round(12 + 88 * Math.sqrt(n / max))}%, var(--surface))`)

/**
 * Request latency over time as a heatmap (Honeycomb / Grafana heatmap): columns are time, rows are latency
 * buckets (slow at the top), colour is how many requests landed there. Hover a cell for the count;
 * the table view lists every number.
 */
export function LatencyHeatmap({ columns, buckets, counts, title, description, cellHeight = 18, labelEvery = 4, formatCount: formatProp, selection, onSelectionChange, ...rest }: LatencyHeatmapProps) {
  const { number, t } = useKitI18n()
  const formatCount = formatProp ?? ((n: number) => number(n))
  const [hover, setHover] = useState<{ c: number; b: number } | null>(null)
  const [anchor, setAnchor] = useState<{ c: number; b: number } | null>(null)
  const [draft, setDraft] = useState<HeatmapSelection | null>(null)
  const box = draft ?? selection ?? null
  const selectable = Boolean(onSelectionChange)
  const max = Math.max(1, ...counts.flat())
  const total = counts.flat().reduce((a, n) => a + n, 0)
  // Share of requests in the slowest third of the buckets, for the spoken summary.
  const slowFrom = Math.ceil((buckets.length * 2) / 3)
  const slow = counts.reduce((a, col) => a + col.slice(slowFrom).reduce((x, n) => x + n, 0), 0)
  const rows = [...buckets.keys()].reverse()

  return (
    <ChartFrame {...rest}
      title={title}
      description={description}
      table={{ columns: [t('chart.time'), ...buckets], rows: columns.map((col, c) => [col, ...buckets.map((_, b) => formatCount(counts[c]?.[b] ?? 0))]) }}
    >
      <div className="flex w-full flex-col gap-2">
        <div
          role="img"
          aria-label={t('heatmap.summary', { title: typeof title === 'string' ? title : t('heatmap.label'), total: formatCount(total), intervals: columns.length, pct: total ? number((slow / total) * 100, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : 0, bucket: buckets[slowFrom - 1] ?? '' })}
          className="relative flex w-full gap-2"
          onMouseLeave={() => {
            setHover(null)
            setAnchor(null)
            setDraft(null)
          }}
          onMouseUp={() => {
            if (anchor && draft) onSelectionChange?.(draft.from === draft.to && draft.minBucket === draft.maxBucket ? null : draft)
            setAnchor(null)
            setDraft(null)
          }}
        >
          <div className="flex flex-col justify-between py-px text-end text-[11px] text-muted" aria-hidden>
            {rows.map((b) => (
              <span key={b} className="flex items-center justify-end whitespace-nowrap" style={{ height: cellHeight }}>
                {buckets[b]}
              </span>
            ))}
          </div>
          <div className={`relative grid min-w-0 flex-1 gap-px ${selectable ? 'cursor-crosshair select-none' : ''}`} style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }} aria-hidden>
            {rows.map((b) =>
              columns.map((_, c) => {
                const n = counts[c]?.[b] ?? 0
                const on = hover?.c === c && hover?.b === b
                return (
                  <span
                    key={`${c}-${b}`}
                    onMouseEnter={() => {
                      setHover({ c, b })
                      if (anchor) setDraft(norm(anchor, { c, b }))
                    }}
                    onMouseDown={(e) => {
                      if (!selectable) return
                      e.preventDefault()
                      setAnchor({ c, b })
                      setDraft(norm({ c, b }, { c, b }))
                    }}
                    className={`rounded-[3px] transition-shadow ${on ? 'ring-2 ring-foreground/60' : ''}`}
                    style={{ height: cellHeight, background: shade(n, max) }}
                  />
                )
              }),
            )}
            {box && (
              <span
                className="pointer-events-none absolute rounded-md border-2"
                style={{
                  borderColor: 'var(--foreground)',
                  background: 'color-mix(in srgb, var(--foreground) 8%, transparent)',
                  left: `${(box.from / columns.length) * 100}%`,
                  width: `${((box.to - box.from + 1) / columns.length) * 100}%`,
                  top: (buckets.length - 1 - box.maxBucket) * (cellHeight + 1) - 2,
                  height: (box.maxBucket - box.minBucket + 1) * (cellHeight + 1) + 3,
                }}
              />
            )}
          </div>
          {hover && (
            <div className="pointer-events-none absolute top-0 end-0 z-10 rounded-2xl border border-separator bg-overlay px-3 py-2 text-xs text-overlay-foreground shadow-overlay" aria-hidden>
              <div className="font-medium text-muted">{columns[hover.c]}</div>
              <div className="mt-1 flex items-center gap-3">
                <span>{buckets[hover.b]}</span>
                <span className="ms-auto font-semibold tabular-nums">{formatCount(counts[hover.c]?.[hover.b] ?? 0)}</span>
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center gap-3 ps-16 text-[11px] text-muted" aria-hidden>
          <div className="flex flex-1 justify-between">
            {columns.map((t, c) => (
              <span key={t + c} className="w-0 overflow-visible whitespace-nowrap">
                {c % labelEvery === 0 ? t : ''}
              </span>
            ))}
          </div>
        </div>
        {selectable && (
          <p className="sr-only" aria-live="polite">
            {selection ? t('heatmap.selected', { from: columns[selection.from], to: columns[selection.to], min: buckets[selection.minBucket], max: buckets[selection.maxBucket] }) : t('heatmap.noSelection')}
          </p>
        )}
        <div className="flex items-center justify-end gap-2 text-[11px] text-muted" aria-hidden>
          <span>0</span>
          <span className="h-2 w-28 rounded-full" style={{ background: `linear-gradient(90deg, ${shade(0.0001, 1)}, ${shade(1, 1)})` }} />
          <span>{formatCount(max)} requests</span>
        </div>
      </div>
    </ChartFrame>
  )
}
