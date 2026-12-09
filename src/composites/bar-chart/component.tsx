import { useMemo, useState, type ReactNode } from 'react'
import { ChartLegend } from '../chart-legend/component'
import { ChartFrame, ChartTooltip, defaultFormat, niceTicks, seriesColor, useWidth } from '../_chart/core'

export interface BarSeries {
  id: string
  name: string
  data: number[]
  slot?: number
}

export interface BarChartProps {
  categories: string[]
  series: BarSeries[]
  title?: ReactNode
  description?: ReactNode
  /** vertical: columns · horizontal: bars with labels on the left. */
  orientation?: 'vertical' | 'horizontal'
  /** Stack series (only when they sum to a whole); otherwise grouped side by side. */
  stacked?: boolean
  height?: number
  formatValue?: (v: number) => string
  /** Print values at the end of each bar (single series). */
  showValues?: boolean
  actions?: ReactNode
}

/** Vertical/horizontal, grouped/stacked bar chart with hover tooltip and table view (Tabler chart, AntD-style bars). */
export function BarChart({ categories, series, title, description, orientation = 'vertical', stacked, height, formatValue = defaultFormat, showValues, actions }: BarChartProps) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<{ c: number; s: number } | null>(null)
  const horizontal = orientation === 'horizontal'
  const H = height ?? (horizontal ? Math.max(120, categories.length * (stacked ? 32 : 18 * series.length + 14) + 32) : 240)
  const pad = horizontal ? { top: 8, right: showValues ? 56 : 16, bottom: 24, left: 104 } : { top: 12, right: 12, bottom: 28, left: 44 }
  const slotOf = (s: BarSeries) => s.slot ?? series.indexOf(s)

  const totals = categories.map((_, ci) => (stacked ? series.reduce((a, s) => a + Math.max(0, s.data[ci]), 0) : Math.max(...series.map((s) => s.data[ci]))))
  const ticks = useMemo(() => niceTicks(0, Math.max(...totals, 1)), [totals])
  const max = ticks[ticks.length - 1]
  const plotW = Math.max(10, width - pad.left - pad.right)
  const plotH = H - pad.top - pad.bottom
  const band = (horizontal ? plotH : plotW) / categories.length
  const inner = band * 0.7
  const groupW = stacked ? inner : inner / series.length
  const scale = (v: number) => (v / max) * (horizontal ? plotW : plotH)
  const R = 4

  // A bar with rounded data end (4px) and a square baseline end.
  const barPath = (x: number, y: number, w: number, h: number, round: boolean) => {
    const r = round ? Math.min(R, w / 2, h / 2) : 0
    if (horizontal) return `M${x},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h - r}Q${x + w},${y + h} ${x + w - r},${y + h}H${x}Z`
    return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`
  }

  const marks = categories.flatMap((_, ci) => {
    let acc = 0
    return series.map((s, si) => {
      const v = Math.max(0, s.data[ci])
      const len = scale(v)
      const offset = stacked ? scale(acc) : 0
      acc += v
      const isTop = !stacked || si === series.length - 1 || series.slice(si + 1).every((n) => n.data[ci] <= 0)
      const gapPx = stacked && si > 0 ? 2 : 0 // 2px surface gap between stacked segments
      if (horizontal) {
        const y = pad.top + ci * band + (band - inner) / 2 + (stacked ? 0 : si * groupW)
        return { ci, si, v, d: barPath(pad.left + offset + gapPx, y + (stacked ? 0 : 1), Math.max(0, len - gapPx), groupW - (stacked ? 0 : 2), isTop), cx: pad.left + offset + len, cy: y }
      }
      const x = pad.left + ci * band + (band - inner) / 2 + (stacked ? 0 : si * groupW)
      const y = pad.top + plotH - offset - len
      return { ci, si, v, d: barPath(x + (stacked ? 0 : 1), y, groupW - (stacked ? 0 : 2), Math.max(0, len - gapPx), isTop), cx: x + groupW / 2, cy: y }
    })
  })

  const table = { columns: ['Category', ...series.map((s) => s.name)], rows: categories.map((c, ci) => [c, ...series.map((s) => formatValue(s.data[ci]))]) }

  return (
    <ChartFrame title={title} description={description} table={table} actions={actions}>
      <div ref={ref} className="relative w-full">
        <svg width={width} height={H} role="img" aria-label={`${typeof title === 'string' ? title : 'Bar chart'}: ${categories.length} categories`}>
          {ticks.map((t) => {
            const p = horizontal ? pad.left + scale(t) : pad.top + plotH - scale(t)
            return horizontal ? (
              <g key={t}>
                <line x1={p} x2={p} y1={pad.top} y2={pad.top + plotH} stroke="var(--separator)" strokeOpacity={t ? 0.7 : 1} strokeDasharray={t ? '1 5' : undefined} strokeLinecap="round" />
                <text x={p} y={H - 6} textAnchor="middle" fontSize={11} fill="var(--muted)">
                  {formatValue(t)}
                </text>
              </g>
            ) : (
              <g key={t}>
                <line x1={pad.left} x2={pad.left + plotW} y1={p} y2={p} stroke="var(--separator)" strokeOpacity={t ? 0.7 : 1} strokeDasharray={t ? '1 5' : undefined} strokeLinecap="round" />
                <text x={pad.left - 8} y={p + 4} textAnchor="end" fontSize={11} fill="var(--muted)">
                  {formatValue(t)}
                </text>
              </g>
            )
          })}
          {categories.map((c, ci) =>
            horizontal ? (
              <text key={c} x={pad.left - 8} y={pad.top + ci * band + band / 2 + 4} textAnchor="end" fontSize={12} fill="var(--foreground)">
                {c.length > 14 ? `${c.slice(0, 13)}…` : c}
              </text>
            ) : (
              <text key={c} x={pad.left + ci * band + band / 2} y={H - 8} textAnchor="middle" fontSize={11} fill="var(--muted)">
                {c}
              </text>
            ),
          )}
          {marks.map((m) => (
            <path
              key={`${m.ci}-${m.si}`}
              className={horizontal ? 'chart-grow-x' : 'chart-grow'}
              style={{ animationDelay: `${m.ci * 30}ms`, transformOrigin: horizontal ? 'left' : 'bottom' }}
              d={m.d}
              fill={seriesColor(slotOf(series[m.si]))}
              opacity={hover && (hover.c !== m.ci || (!stacked && hover.s !== m.si)) ? 0.45 : 1}
              onPointerEnter={() => setHover({ c: m.ci, s: m.si })}
              onPointerLeave={() => setHover(null)}
            />
          ))}
          {showValues &&
            series.length === 1 &&
            marks.map((m) => (
              <text key={`v${m.ci}`} x={horizontal ? m.cx + 6 : m.cx} y={horizontal ? m.cy + groupW / 2 + 4 : m.cy - 6} textAnchor={horizontal ? 'start' : 'middle'} fontSize={11} fill="var(--foreground)" className="tabular-nums">
                {formatValue(m.v)}
              </text>
            ))}
        </svg>
        {hover && (
          <ChartTooltip
            x={horizontal ? pad.left + scale(totals[hover.c]) : pad.left + hover.c * band + band / 2}
            y={horizontal ? pad.top + hover.c * band : pad.top}
            width={width}
            title={categories[hover.c]}
            rows={(stacked ? series : [series[hover.s]]).map((s) => ({ name: s.name, value: formatValue(s.data[hover.c]), color: seriesColor(slotOf(s)) }))}
          />
        )}
      </div>
      {series.length > 1 && <ChartLegend shape="square" items={series.map((s) => ({ id: s.id, name: s.name, color: seriesColor(slotOf(s)) }))} />}
    </ChartFrame>
  )
}
