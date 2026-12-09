import { useId, useMemo, useState, type PointerEvent, type ReactNode } from 'react'
import { ChartLegend } from '../chart-legend/component'
import { ChartFrame, ChartTooltip, defaultFormat, niceTicks, seriesColor, useWidth } from '../_chart/core'

export interface LineSeries {
  id: string
  name: string
  data: number[]
  /** Fixed palette slot (0–7). Defaults to the series index; keep it stable when filtering. */
  slot?: number
}

export interface LineChartProps {
  series: LineSeries[]
  /** X labels, one per data point. */
  labels: string[]
  title?: ReactNode
  description?: ReactNode
  height?: number
  /** Fill under each line (area chart). */
  area?: boolean
  /** Horizontal reference line, e.g. an SLO. */
  threshold?: { value: number; label: string }
  formatValue?: (v: number) => string
  /** Start the y axis at zero (default) or fit the data. */
  zeroBaseline?: boolean
  /** Legend items toggle series. */
  toggleable?: boolean
  actions?: ReactNode
}

const PAD = { top: 12, right: 16, bottom: 24, left: 44 }

/** Multi-series line / area chart with crosshair tooltip, direct labels, threshold and table view (Tabler chart). */
export function LineChart({ series, labels, title, description, height = 240, area, threshold, formatValue = defaultFormat, zeroBaseline = true, toggleable = true, actions }: LineChartProps) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const [hover, setHover] = useState<number | null>(null)
  const gid = useId().replace(/:/g, '')
  const visible = series.filter((s) => !hidden.has(s.id))
  const slotOf = (s: LineSeries) => s.slot ?? series.indexOf(s)

  const { ticks, y, x, plotW, plotH } = useMemo(() => {
    const all = visible.flatMap((s) => s.data).concat(threshold ? [threshold.value] : [])
    const min = zeroBaseline ? Math.min(0, ...all) : Math.min(...all)
    const t = niceTicks(min, Math.max(...all, min + 1))
    const labelW = visible.length <= 4 ? 12 + Math.max(...visible.map((s) => s.name.length)) * 6.6 : 0
    const plotW = Math.max(10, width - PAD.left - PAD.right - labelW)
    const plotH = height - PAD.top - PAD.bottom
    const lo = t[0]
    const hi = t[t.length - 1]
    return {
      ticks: t,
      plotW,
      plotH,
      x: (i: number) => PAD.left + (labels.length > 1 ? (i / (labels.length - 1)) * plotW : plotW / 2),
      y: (v: number) => PAD.top + plotH - ((v - lo) / (hi - lo || 1)) * plotH,
    }
  }, [visible, threshold, zeroBaseline, width, height, labels.length])

  const path = (d: number[]) => d.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('')
  const every = Math.max(1, Math.ceil(labels.length / Math.max(2, Math.floor(plotW / 72))))

  // Direct end labels (≤ 4 series), nudged apart so they never collide.
  const endLabels = useMemo(() => {
    if (visible.length > 4) return []
    const items = visible.map((s) => ({ s, y: y(s.data[s.data.length - 1]) })).sort((a, b) => a.y - b.y)
    for (let i = 1; i < items.length; i++) if (items[i].y - items[i - 1].y < 14) items[i].y = items[i - 1].y + 14
    return items
  }, [visible, y])

  const onMove = (e: PointerEvent<SVGRectElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const px = e.clientX - box.left
    const i = Math.round((px / box.width) * (labels.length - 1))
    setHover(Math.max(0, Math.min(labels.length - 1, i)))
  }

  const table = {
    columns: ['Time', ...series.map((s) => s.name)],
    rows: labels.map((l, i) => [l, ...series.map((s) => formatValue(s.data[i]))]),
  }

  return (
    <ChartFrame title={title} description={description} table={table} actions={actions}>
      <div ref={ref} className="relative w-full">
        <svg width={width} height={height} role="img" aria-label={`${typeof title === 'string' ? title : 'Line chart'}: ${visible.map((s) => s.name).join(', ')}`}>
          <defs>
            {visible.map((s) => (
              <linearGradient key={s.id} id={`${gid}-${s.id}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={seriesColor(slotOf(s))} stopOpacity={0.22} />
                <stop offset="100%" stopColor={seriesColor(slotOf(s))} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={PAD.left + plotW} y1={y(t)} y2={y(t)} stroke="var(--separator)" strokeDasharray={t === ticks[0] ? undefined : '2 4'} />
              <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill="var(--muted)">
                {formatValue(t)}
              </text>
            </g>
          ))}
          {labels.map((l, i) =>
            i % every === 0 || i === labels.length - 1 ? (
              <text key={l + i} x={x(i)} y={height - 6} textAnchor={i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle'} fontSize={11} fill="var(--muted)">
                {l}
              </text>
            ) : null,
          )}
          {threshold && (
            <g>
              <line x1={PAD.left} x2={PAD.left + plotW} y1={y(threshold.value)} y2={y(threshold.value)} stroke="var(--foreground)" strokeOpacity={0.5} strokeDasharray="6 4" />
              <text x={PAD.left + plotW} y={y(threshold.value) - 6} textAnchor="end" fontSize={11} fill="var(--foreground)">
                {threshold.label}
              </text>
            </g>
          )}
          {visible.map((s) => (
            <g key={s.id}>
              {area && <path d={`${path(s.data)}L${x(s.data.length - 1)},${y(ticks[0])}L${x(0)},${y(ticks[0])}Z`} fill={`url(#${gid}-${s.id})`} />}
              <path d={path(s.data)} fill="none" stroke={seriesColor(slotOf(s))} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            </g>
          ))}
          {endLabels.map(({ s, y: ly }) => (
            <text key={s.id} x={PAD.left + plotW + 8} y={ly + 4} fontSize={11} fill="var(--foreground)">
              {s.name}
            </text>
          ))}
          {hover !== null && (
            <g pointerEvents="none">
              <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + plotH} stroke="var(--muted)" strokeOpacity={0.6} />
              {visible.map((s) => (
                <circle key={s.id} cx={x(hover)} cy={y(s.data[hover])} r={4} fill={seriesColor(slotOf(s))} stroke="var(--surface)" strokeWidth={2} />
              ))}
            </g>
          )}
          <rect x={PAD.left} y={PAD.top} width={plotW} height={plotH} fill="transparent" onPointerMove={onMove} onPointerLeave={() => setHover(null)} />
        </svg>
        {hover !== null && (
          <ChartTooltip
            x={x(hover)}
            y={PAD.top}
            width={width}
            title={labels[hover]}
            rows={visible.map((s) => ({ name: s.name, value: formatValue(s.data[hover]), color: seriesColor(slotOf(s)) }))}
          />
        )}
      </div>
      {series.length > 1 && (
        <ChartLegend
          shape={area ? 'square' : 'line'}
          items={series.map((s) => ({ id: s.id, name: s.name, color: seriesColor(slotOf(s)) }))}
          hidden={hidden}
          onToggle={
            toggleable
              ? (id) =>
                  setHidden((h) => {
                    const n = new Set(h)
                    if (n.has(id)) n.delete(id)
                    else if (series.length - n.size > 1) n.add(id)
                    return n
                  })
              : undefined
          }
        />
      )}
    </ChartFrame>
  )
}
