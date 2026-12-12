'use client'

import type { ReactNode } from 'react'
import { CartesianGrid, ReferenceLine, ResponsiveContainer, Scatter, ScatterChart as RScatterChart, Tooltip, XAxis, YAxis, ZAxis } from 'recharts'
import { ChartLegend } from '../chart-legend/component'
import { ChartFrame, defaultFormat, niceTicks, seriesColor } from '../_chart/core'
import { gridProps, useChartMotion, xAxisProps, yAxisProps } from '../_chart/recharts'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface ScatterPoint {
  x: number
  y: number
  /** Bubble size (with `bubble`). */
  z?: number
  /** Names the point in the tooltip and the table ("api-gateway"). */
  label?: string
}

export interface ScatterSeries {
  id: string
  name: string
  points: ScatterPoint[]
  slot?: number
  color?: string
}

export interface ScatterChartProps extends DomProps {
  series: ScatterSeries[]
  title?: ReactNode
  description?: ReactNode
  /** Axis names, also used in the tooltip and table. */
  xLabel: string
  yLabel: string
  zLabel?: string
  formatX?: (v: number) => string
  formatY?: (v: number) => string
  formatZ?: (v: number) => string
  /** Size points by `z` (a bubble chart). */
  bubble?: boolean
  /** Lines that split the plot, e.g. averages or targets. */
  referenceX?: { value: number; label: string }
  referenceY?: { value: number; label: string }
  height?: number
  actions?: ReactNode
}

interface Payload {
  payload?: ScatterPoint & { series?: string }
  color?: string
  fill?: string
}

/** Two measures per item, one dot each (latency vs traffic, price vs rating), with optional bubble size, reference lines and a table view. */
export function ScatterChart({ series, title, description, xLabel, yLabel, zLabel, formatX = defaultFormat, formatY = defaultFormat, formatZ = defaultFormat, bubble, referenceX, referenceY, height = 300, actions, ...rest }: ScatterChartProps) {
  const { t } = useKitI18n()
  const motion = useChartMotion()
  const colorOf = (s: ScatterSeries, i: number) => s.color ?? seriesColor(s.slot ?? i)
  const count = series.reduce((a, s) => a + s.points.length, 0)
  const all = series.flatMap((s) => s.points)
  // Round ticks from zero (or below it) to just past the data, including the reference lines.
  const ticksFor = (vals: number[]) => niceTicks(Math.min(0, ...vals), Math.max(1, ...vals))
  const xTicks = ticksFor([...all.map((p) => p.x), ...(referenceX ? [referenceX.value] : [])])
  const yTicks = ticksFor([...all.map((p) => p.y), ...(referenceY ? [referenceY.value] : [])])
  const table = {
    columns: [t('chart.item'), ...(series.length > 1 ? [t('chart.series')] : []), xLabel, yLabel, ...(bubble && zLabel ? [zLabel] : [])],
    rows: series.flatMap((s) => s.points.map((p, i) => [p.label ?? `${s.name} ${i + 1}`, ...(series.length > 1 ? [s.name] : []), formatX(p.x), formatY(p.y), ...(bubble && zLabel ? [formatZ(p.z ?? 0)] : [])])),
  }
  return (
    <ChartFrame {...rest} title={title} description={description} table={table} actions={actions}>
      <span className="-mb-2 text-xs text-muted" aria-hidden>
        {yLabel}
      </span>
      <div role="img" aria-label={t('chart.scatterSummary', { title: typeof title === 'string' ? title : t('chart.scatter'), count, x: xLabel, y: yLabel })} className="w-full" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 600, height }}>
          <RScatterChart margin={{ top: 8, right: 16, bottom: 20, left: 8 }} accessibilityLayer={false}>
            <CartesianGrid {...gridProps} vertical />
            <XAxis type="number" dataKey="x" name={xLabel} {...xAxisProps} domain={[xTicks[0], xTicks[xTicks.length - 1]]} ticks={xTicks} tickFormatter={(v: number) => formatX(v)} label={{ value: xLabel, position: 'insideBottom', offset: -14, fill: 'var(--muted)', fontSize: 11 }} />
            <YAxis type="number" dataKey="y" name={yLabel} {...yAxisProps} width={56} domain={[yTicks[0], yTicks[yTicks.length - 1]]} ticks={yTicks} tickFormatter={(v: number) => formatY(v)} />
            <ZAxis type="number" dataKey="z" range={bubble ? [40, 520] : [70, 70]} />
            {referenceX && <ReferenceLine x={referenceX.value} stroke="var(--muted)" strokeDasharray="4 4" label={{ value: referenceX.label, position: 'insideTopRight', fill: 'var(--muted)', fontSize: 11 }} />}
            {referenceY && <ReferenceLine y={referenceY.value} stroke="var(--muted)" strokeDasharray="4 4" label={{ value: referenceY.label, position: 'insideTopLeft', fill: 'var(--muted)', fontSize: 11 }} />}
            <Tooltip
              cursor={{ stroke: 'var(--muted)', strokeDasharray: '4 4', strokeOpacity: 0.5 }}
              content={(p) => {
                const item = (p.payload as unknown as Payload[] | undefined)?.[0]
                const pt = item?.payload
                if (!p.active || !pt) return null
                return (
                  <div className="min-w-40 rounded-2xl border border-separator bg-overlay px-3 py-2.5 text-xs text-overlay-foreground shadow-overlay">
                    <div className="mb-1.5 flex items-center gap-2 font-medium">
                      <span className="size-2 rounded-full" style={{ background: item?.fill ?? item?.color }} aria-hidden />
                      {pt.label ?? pt.series}
                    </div>
                    <dl className="grid grid-cols-[auto_auto] gap-x-4 gap-y-1">
                      <dt className="text-muted">{xLabel}</dt>
                      <dd className="text-end font-semibold tabular-nums">{formatX(pt.x)}</dd>
                      <dt className="text-muted">{yLabel}</dt>
                      <dd className="text-end font-semibold tabular-nums">{formatY(pt.y)}</dd>
                      {bubble && zLabel && pt.z !== undefined && (
                        <>
                          <dt className="text-muted">{zLabel}</dt>
                          <dd className="text-end font-semibold tabular-nums">{formatZ(pt.z)}</dd>
                        </>
                      )}
                    </dl>
                  </div>
                )
              }}
            />
            {series.map((s, i) => (
              <Scatter key={s.id} name={s.name} data={s.points.map((p) => ({ ...p, series: s.name }))} fill={colorOf(s, i)} fillOpacity={bubble ? 0.6 : 0.85} stroke="var(--surface)" strokeWidth={1} {...motion} />
            ))}
          </RScatterChart>
        </ResponsiveContainer>
      </div>
      {series.length > 1 && <ChartLegend items={series.map((s, i) => ({ id: s.id, name: s.name, color: colorOf(s, i) }))} />}
    </ChartFrame>
  )
}
