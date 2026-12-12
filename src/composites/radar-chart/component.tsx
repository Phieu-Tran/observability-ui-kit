'use client'

import { useState, type ReactNode } from 'react'
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart as RRadarChart, ResponsiveContainer, Tooltip } from 'recharts'
import { ChartLegend } from '../chart-legend/component'
import { ChartFrame, defaultFormat, seriesColor } from '../_chart/core'
import { TooltipCard, useChartMotion } from '../_chart/recharts'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface RadarSeries {
  id: string
  name: string
  /** One value per axis, in the order of `axes`. */
  data: number[]
  slot?: number
  /** A comparison (last quarter, the team average): dashed outline, no fill. */
  dashed?: boolean
}

export interface RadarChartProps extends DomProps {
  /** The spokes: skills, product attributes, SLO dimensions (3–10 read well). */
  axes: string[]
  series: RadarSeries[]
  title?: ReactNode
  description?: ReactNode
  /** Top of the scale; default the largest value. */
  max?: number
  formatValue?: (v: number) => string
  height?: number
  /** Circles instead of polygons for the grid. */
  gridShape?: 'polygon' | 'circle'
  actions?: ReactNode
}

/** Several measures of one or more things on spokes around a centre (skills, plan features, service health dimensions), with a toggling legend and a table view. */
export function RadarChart({ axes, series, title, description, max, formatValue = defaultFormat, height = 320, gridShape = 'polygon', actions, ...rest }: RadarChartProps) {
  const { t } = useKitI18n()
  const motion = useChartMotion()
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const rows = axes.map((a, i) => Object.fromEntries([['axis', a], ...series.map((s) => [s.id, s.data[i] ?? 0])]))
  const colorOf = (s: RadarSeries, i: number) => seriesColor(s.slot ?? i)
  const top = max ?? Math.max(1, ...series.flatMap((s) => s.data))
  const table = { columns: [t('chart.axis'), ...series.map((s) => s.name)], rows: axes.map((a, i) => [a, ...series.map((s) => formatValue(s.data[i] ?? 0))]) }
  return (
    <ChartFrame {...rest} title={title} description={description} table={table} actions={actions}>
      <div role="img" aria-label={t('chart.radarSummary', { title: typeof title === 'string' ? title : t('chart.radar'), axes: axes.length, series: series.map((s) => s.name).join(', ') })} className="w-full" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 480, height }}>
          <RRadarChart data={rows} outerRadius="72%" accessibilityLayer={false}>
            <PolarGrid stroke="var(--separator)" gridType={gridShape} />
            <PolarAngleAxis dataKey="axis" tick={{ fill: 'var(--foreground)', fontSize: 12 }} />
            <PolarRadiusAxis domain={[0, top]} tick={false} axisLine={false} />
            <Tooltip content={(p) => <TooltipCard active={p.active} payload={p.payload} label={p.label} formatValue={formatValue} indicator="dot" />} />
            {series.map((s, i) =>
              hidden.has(s.id) ? null : (
                <Radar
                  key={s.id}
                  name={s.name}
                  dataKey={s.id}
                  stroke={colorOf(s, i)}
                  strokeWidth={2}
                  strokeDasharray={s.dashed ? '5 4' : undefined}
                  fill={colorOf(s, i)}
                  fillOpacity={s.dashed ? 0 : 0.18}
                  dot={{ r: 3, fill: colorOf(s, i), strokeWidth: 0 }}
                  {...motion}
                />
              ),
            )}
          </RRadarChart>
        </ResponsiveContainer>
      </div>
      {series.length > 1 && (
        <ChartLegend
          shape="line"
          items={series.map((s, i) => ({ id: s.id, name: s.name, color: colorOf(s, i) }))}
          hidden={hidden}
          onToggle={(id) =>
            setHidden((h) => {
              const n = new Set(h)
              if (n.has(id)) n.delete(id)
              else if (n.size < series.length - 1) n.add(id)
              return n
            })
          }
        />
      )}
    </ChartFrame>
  )
}
