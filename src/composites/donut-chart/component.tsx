import { useState, type ReactNode } from 'react'
import { ChartLegend } from '../chart-legend/component'
import { ChartFrame, ChartTooltip, defaultFormat, seriesColor } from '../_chart/core'

export interface DonutSegment {
  id: string
  label: string
  value: number
  slot?: number
}

export interface DonutChartProps {
  segments: DonutSegment[]
  title?: ReactNode
  description?: ReactNode
  size?: number
  /** Ring thickness in px. */
  thickness?: number
  /** Center text; defaults to the formatted total. */
  centerLabel?: ReactNode
  centerCaption?: ReactNode
  formatValue?: (v: number) => string
  actions?: ReactNode
}

/** Parts of a whole as a ring with center total, legend with shares and table view (Tabler donut chart). */
export function DonutChart({ segments, title, description, size = 180, thickness = 22, centerLabel, centerCaption = 'Total', formatValue = defaultFormat, actions }: DonutChartProps) {
  const [hover, setHover] = useState<number | null>(null)
  const total = segments.reduce((a, s) => a + s.value, 0) || 1
  const r = size / 2 - 2
  const ri = r - thickness
  const c = size / 2
  const gapAngle = segments.length > 1 ? 2 / r : 0 // ~2px surface gap between segments
  const pct = (v: number) => `${((v / total) * 100).toFixed(1)}%`

  let a0 = -Math.PI / 2
  const arcs = segments.map((s, i) => {
    const sweep = (s.value / total) * Math.PI * 2
    const start = a0 + gapAngle / 2
    const end = a0 + sweep - gapAngle / 2
    a0 += sweep
    const large = end - start > Math.PI ? 1 : 0
    const p = (rad: number, a: number) => `${c + rad * Math.cos(a)},${c + rad * Math.sin(a)}`
    const d = end <= start ? '' : `M${p(r, start)}A${r},${r} 0 ${large} 1 ${p(r, end)}L${p(ri, end)}A${ri},${ri} 0 ${large} 0 ${p(ri, start)}Z`
    const mid = (start + end) / 2
    return { s, i, d, tx: c + (r + 8) * Math.cos(mid), ty: c + (r + 8) * Math.sin(mid) }
  })

  const table = { columns: ['Segment', 'Value', 'Share'], rows: segments.map((s) => [s.label, formatValue(s.value), pct(s.value)]) }
  const slotOf = (s: DonutSegment, i: number) => s.slot ?? i

  return (
    <ChartFrame title={title} description={description} table={table} actions={actions}>
      <div className="flex flex-wrap items-center gap-6">
        <div className="relative" style={{ width: size, height: size }}>
          <svg width={size} height={size} role="img" aria-label={`${typeof title === 'string' ? title : 'Donut chart'}: ${segments.map((s) => `${s.label} ${pct(s.value)}`).join(', ')}`}>
            {arcs.map(({ s, i, d }) => (
              <path key={s.id} d={d} fill={seriesColor(slotOf(s, i))} opacity={hover !== null && hover !== i ? 0.45 : 1} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} />
            ))}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xl font-semibold tabular-nums">{hover !== null ? pct(segments[hover].value) : centerLabel ?? formatValue(total)}</span>
            <span className="text-xs text-muted">{hover !== null ? segments[hover].label : centerCaption}</span>
          </div>
          {hover !== null && (
            <ChartTooltip x={arcs[hover].tx} y={arcs[hover].ty} width={size} rows={[{ name: segments[hover].label, value: `${formatValue(segments[hover].value)} · ${pct(segments[hover].value)}`, color: seriesColor(slotOf(segments[hover], hover)) }]} />
          )}
        </div>
        <ChartLegend
          orientation="vertical"
          className="min-w-44 flex-1"
          items={segments.map((s, i) => ({ id: s.id, name: s.label, color: seriesColor(slotOf(s, i)), value: `${formatValue(s.value)} · ${pct(s.value)}` }))}
        />
      </div>
    </ChartFrame>
  )
}
