import { useState, type ReactNode } from 'react'
import { ChartFrame } from '../../../composites/_chart/core'

export interface LatencyHeatmapProps {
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
}

/** Sequential colour from one hue: the surface at zero, the full chart blue at the max (square-root scale). */
const shade = (n: number, max: number) => (n <= 0 ? 'var(--default)' : `color-mix(in oklch, var(--chart-1) ${Math.round(15 + 85 * Math.sqrt(n / max))}%, var(--surface))`)

/**
 * Request latency over time as a heatmap (Honeycomb / Grafana heatmap): columns are time, rows are latency
 * buckets (slow at the top), colour is how many requests landed there. Hover a cell for the count;
 * the table view lists every number.
 */
export function LatencyHeatmap({ columns, buckets, counts, title, description, cellHeight = 18, labelEvery = 4, formatCount = (n) => n.toLocaleString('en-US') }: LatencyHeatmapProps) {
  const [hover, setHover] = useState<{ c: number; b: number } | null>(null)
  const max = Math.max(1, ...counts.flat())
  const total = counts.flat().reduce((a, n) => a + n, 0)
  // Share of requests in the slowest third of the buckets, for the spoken summary.
  const slowFrom = Math.ceil((buckets.length * 2) / 3)
  const slow = counts.reduce((a, col) => a + col.slice(slowFrom).reduce((x, n) => x + n, 0), 0)
  const rows = [...buckets.keys()].reverse()

  return (
    <ChartFrame
      title={title}
      description={description}
      table={{ columns: ['Time', ...buckets], rows: columns.map((t, c) => [t, ...buckets.map((_, b) => formatCount(counts[c]?.[b] ?? 0))]) }}
    >
      <div className="flex w-full flex-col gap-2">
        <div
          role="img"
          aria-label={`${typeof title === 'string' ? title : 'Latency heatmap'}: ${formatCount(total)} requests over ${columns.length} intervals, ${total ? ((slow / total) * 100).toFixed(1) : 0}% slower than ${buckets[slowFrom - 1] ?? ''}`}
          className="relative flex w-full gap-2"
          onMouseLeave={() => setHover(null)}
        >
          <div className="flex flex-col justify-between py-px text-end text-[11px] text-muted" aria-hidden>
            {rows.map((b) => (
              <span key={b} className="flex items-center justify-end whitespace-nowrap" style={{ height: cellHeight }}>
                {buckets[b]}
              </span>
            ))}
          </div>
          <div className="grid min-w-0 flex-1 gap-px" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }} aria-hidden>
            {rows.map((b) =>
              columns.map((_, c) => {
                const n = counts[c]?.[b] ?? 0
                const on = hover?.c === c && hover?.b === b
                return (
                  <span
                    key={`${c}-${b}`}
                    onMouseEnter={() => setHover({ c, b })}
                    className={`rounded-[3px] transition-shadow ${on ? 'ring-2 ring-foreground/60' : ''}`}
                    style={{ height: cellHeight, background: shade(n, max) }}
                  />
                )
              }),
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
        <div className="flex items-center justify-end gap-2 text-[11px] text-muted" aria-hidden>
          <span>0</span>
          <span className="h-2 w-28 rounded-full" style={{ background: `linear-gradient(90deg, ${shade(0.0001, 1)}, ${shade(1, 1)})` }} />
          <span>{formatCount(max)} requests</span>
        </div>
      </div>
    </ChartFrame>
  )
}
