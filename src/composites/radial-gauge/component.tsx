'use client'

import type { ReactNode } from 'react'
import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from 'recharts'
import { useChartMotion } from '../_chart/recharts'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface RadialGaugeProps extends DomProps {
  value: number
  max?: number
  label: ReactNode
  /** Text in the middle; defaults to the percentage. */
  valueLabel?: ReactNode
  /** Semantic tone, or "auto": success ≥ 90%, warning ≥ 70%, danger below (invert flips it). */
  tone?: 'auto' | 'accent' | 'success' | 'warning' | 'danger'
  invert?: boolean
  size?: number
  thickness?: number
  /** Gauge arc: full circle or a 240° dial. */
  shape?: 'circle' | 'dial'
}

/** Progress / SLO gauge on Recharts RadialBar (AntD Progress dashboard, HeroUI Pro radial chart). */
export function RadialGauge({ value, max = 100, label, valueLabel, tone = 'auto', invert, size = 140, thickness = 12, shape = 'dial', ...rest }: RadialGaugeProps) {
  const { t: say } = useKitI18n()
  const motion = useChartMotion()
  const pct = Math.max(0, Math.min(1, value / max))
  const good = invert ? 1 - pct : pct
  const t = tone === 'auto' ? (good >= 0.9 ? 'success' : good >= 0.7 ? 'warning' : 'danger') : tone
  const [start, end] = shape === 'dial' ? [210, -30] : [90, -270]
  return (
    <div {...rest} className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: shape === 'dial' ? size * 0.86 : size }} role="img" aria-label={`${typeof label === 'string' ? label : say('gauge.label')}: ${Math.round(pct * 100)}%`}>
        <ResponsiveContainer width="100%" height={size} initialDimension={{ width: size, height: size }}>
          <RadialBarChart data={[{ v: value }]} innerRadius={size / 2 - thickness - 2} outerRadius={size / 2 - 2} startAngle={start} endAngle={end} barSize={thickness} accessibilityLayer={false}>
            <PolarAngleAxis type="number" domain={[0, max]} tick={false} axisLine={false} />
            <RadialBar dataKey="v" cornerRadius={thickness} fill={`var(--${t})`} background={{ fill: 'var(--default)' }} {...motion} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center justify-center text-center" style={{ height: size }}>
          <span className="text-xl font-semibold tracking-tight tabular-nums">{valueLabel ?? `${Math.round(pct * 100)}%`}</span>
        </div>
      </div>
      <span className="text-sm text-muted">{label}</span>
    </div>
  )
}
