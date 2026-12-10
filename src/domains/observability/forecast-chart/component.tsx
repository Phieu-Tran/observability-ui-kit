'use client'

import { useId, useMemo, type ReactNode } from 'react'
import { Area, CartesianGrid, ComposedChart, Line, ReferenceArea, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartFrame, defaultFormat, seriesColor } from '../../../composites/_chart/core'
import { activeDot, areaCursor, gridProps, TooltipCard, useChartMotion, xAxisProps, yAxisProps } from '../../../composites/_chart/recharts'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

/** Least squares line through the points, and how far the points sit from it. */
export function fitLinear(values: number[]) {
  const n = values.length
  if (n < 2) return { slope: 0, intercept: values[0] ?? 0, spread: 0 }
  const mx = (n - 1) / 2
  const my = values.reduce((a, b) => a + b, 0) / n
  let sxy = 0
  let sxx = 0
  values.forEach((y, x) => {
    sxy += (x - mx) * (y - my)
    sxx += (x - mx) ** 2
  })
  const slope = sxy / sxx
  const intercept = my - slope * mx
  const spread = Math.sqrt(values.reduce((a, y, x) => a + (y - (intercept + slope * x)) ** 2, 0) / Math.max(1, n - 2))
  return { slope, intercept, spread }
}

/**
 * The trend carried forward `horizon` points, with a band that widens the further it goes, and the first future
 * point where the trend reaches `capacity` (or undefined when it never does in the horizon).
 */
export function forecast(values: number[], horizon: number, capacity?: number) {
  const { slope, intercept, spread } = fitLinear(values)
  const n = values.length
  const center = Array.from({ length: horizon }, (_, i) => intercept + slope * (n + i))
  const width = (i: number) => spread * 1.64 * Math.sqrt(1 + (i + 1) / Math.max(1, n) + ((i + 1) / Math.max(1, n)) ** 2 * 3)
  const lower = center.map((v, i) => v - width(i))
  const upper = center.map((v, i) => v + width(i))
  const reach = capacity === undefined || slope <= 0 ? undefined : center.findIndex((v) => v >= capacity)
  return { center, lower, upper, slope, reachesAt: reach === undefined || reach < 0 ? undefined : reach }
}

export interface ForecastChartProps extends DomProps {
  title?: ReactNode
  description?: ReactNode
  /** Labels of the measured points. */
  labels: string[]
  values: number[]
  /** Labels of the future points: as many as the forecast should reach. */
  futureLabels: string[]
  /** The limit (disk size, 100 %): a red line, and the "reaches it" point. */
  capacity?: number
  capacityLabel?: string
  formatValue?: (v: number) => string
  height?: number
  /** Header controls: history length, horizon. */
  actions?: ReactNode
  /** Says when the limit is reached, e.g. (label) => `full around ${label}`. */
  verdict?: (at: string | undefined, index: number | undefined) => ReactNode
}

/**
 * A measured series and its forecast (Checkmk forecast graphs): solid history, a dashed trend with a band that
 * widens with distance, a "now" divider, the capacity line and the point where the trend meets it.
 */
export function ForecastChart({ title, description, labels, values, futureLabels, capacity, capacityLabel: capacityLabelIn, formatValue = defaultFormat, height = 220, actions, verdict, ...rest }: ForecastChartProps) {
  const { t } = useKitI18n()
  const capacityLabel = capacityLabelIn ?? t('forecast.capacity')
  const motion = useChartMotion()
  const gid = useId().replace(/:/g, '')
  const f = useMemo(() => forecast(values, futureLabels.length, capacity), [values, futureLabels.length, capacity])
  const now = labels.at(-1)
  const rows = [
    ...labels.map((l, i) => ({ label: l, value: values[i], trend: i === labels.length - 1 ? values[i] : undefined, band: i === labels.length - 1 ? [values[i], values[i]] : undefined })),
    ...futureLabels.map((l, i) => ({ label: l, value: undefined, trend: f.center[i], band: [f.lower[i], f.upper[i]] as [number, number] })),
  ]
  const hitLabel = f.reachesAt !== undefined ? futureLabels[f.reachesAt] : undefined
  const said = verdict?.(hitLabel, f.reachesAt) ?? (hitLabel ? t('forecast.reaches', { what: capacityLabel, when: hitLabel }) : t('forecast.notReach', { what: capacityLabel, when: futureLabels.at(-1) ?? '' }))
  return (
    <ChartFrame {...rest}
      title={title}
      description={description}
      actions={actions}
      table={{ columns: [t('chart.time'), t('forecast.measured'), t('forecast.label'), t('forecast.low'), t('forecast.high')], rows: rows.map((r) => [r.label, r.value === undefined ? '' : formatValue(r.value), r.trend === undefined ? '' : formatValue(r.trend), r.band ? formatValue(r.band[0]) : '', r.band ? formatValue(r.band[1]) : '']) }}
    >
      <p className={`text-sm ${hitLabel ? 'font-medium text-danger' : 'text-muted'}`}>{said}</p>
      <div role="img" aria-label={`${typeof title === 'string' ? title : t('forecast.label')}: ${said}`} className="w-full" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 600, height }}>
          <ComposedChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} accessibilityLayer={false}>
            <defs>
              <linearGradient id={`${gid}-h`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={seriesColor(0)} stopOpacity={0.28} />
                <stop offset="95%" stopColor={seriesColor(0)} stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="label" {...xAxisProps} />
            <YAxis {...yAxisProps} tickFormatter={(v: number) => formatValue(v)} width={56} domain={capacity !== undefined ? [0, capacity] : undefined} allowDataOverflow={capacity !== undefined} />
            <Tooltip cursor={areaCursor} content={(p) => <TooltipCard active={p.active} payload={p.payload?.filter((x) => x.dataKey !== 'band')} label={p.label} formatValue={formatValue} />} />
            {now && <ReferenceArea x1={now} x2={futureLabels.at(-1)} fill="var(--default)" fillOpacity={0.35} />}
            <Area dataKey="band" stroke="none" fill={seriesColor(0)} fillOpacity={0.12} isAnimationActive={false} activeDot={false} name="range" />
            <Area dataKey="value" name="measured" type="monotone" stroke={seriesColor(0)} strokeWidth={2} fill={`url(#${gid}-h)`} dot={false} activeDot={{ ...activeDot, fill: seriesColor(0) }} {...motion} />
            <Line dataKey="trend" name="forecast" type="linear" stroke={seriesColor(0)} strokeWidth={2} strokeDasharray="6 4" dot={false} activeDot={{ ...activeDot, fill: seriesColor(0) }} isAnimationActive={false} />
            {now && <ReferenceLine x={now} stroke="var(--foreground)" strokeOpacity={0.35} label={{ value: 'now', position: 'insideBottomLeft', fill: 'var(--muted)', fontSize: 11 }} />}
            {capacity !== undefined && <ReferenceLine y={capacity} stroke="var(--danger)" strokeOpacity={0.8} strokeDasharray="6 4" label={{ value: capacityLabel, position: 'insideTopRight', fill: 'var(--muted)', fontSize: 11 }} />}
            {hitLabel && capacity !== undefined && <ReferenceDot x={hitLabel} y={capacity} r={5} fill="var(--danger)" stroke="var(--surface)" strokeWidth={2} />}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  )
}
