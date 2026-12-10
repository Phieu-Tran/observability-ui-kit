'use client'

import type { ReactNode } from 'react'
import { Card, Link } from '@heroui/react'
import { Sparkline } from '../../../composites/sparkline/component'
import { StatusDot } from '../../../composites/status-dot/component'
import { Trending } from '../../../composites/trending/component'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

export interface MetricCardProps extends DomProps {
  label: string
  value: number
  unit?: string
  precision?: number
  /** Recent values for the sparkline (oldest first). */
  data?: number[]
  /** Change vs the previous period, in percent. */
  trend?: number
  /** Lower is better (latency, error rate): flips the trend colour. */
  invert?: boolean
  /** Warning and critical limits; the card shows a status from them. */
  thresholds?: { warning: number; critical: number }
  /** Palette slot for the sparkline. */
  slot?: number
  /** Where "View" goes, e.g. the metric explorer. */
  href?: string
  footer?: ReactNode
}

type Level = 'ok' | 'warning' | 'critical'

function levelOf(v: number, t: MetricCardProps['thresholds'], invert?: boolean): Level {
  if (!t) return 'ok'
  const past = (limit: number) => (invert ? v >= limit : v <= limit)
  return past(t.critical) ? 'critical' : past(t.warning) ? 'warning' : 'ok'
}

const DOT: Record<Level, { status: 'success' | 'warning' | 'error'; label: string }> = {
  ok: { status: 'success', label: 'Healthy' },
  warning: { status: 'warning', label: 'Warning' },
  critical: { status: 'error', label: 'Critical' },
}

/**
 * A KPI card for a metric (Datadog query value / Grafana stat): value with unit, change vs last period,
 * status from warning and critical thresholds, and a sparkline of the recent trend.
 */
export function MetricCard({ label, value, unit, precision = 1, data, trend, invert, thresholds, slot = 0, href, footer, ...rest }: MetricCardProps) {
  const { number } = useKitI18n()
  const level = levelOf(value, thresholds, invert)
  const shown = number(value, { maximumFractionDigits: precision, minimumFractionDigits: precision })
  return (
    <Card {...rest} className={level === 'critical' ? 'ring-1 ring-danger/50' : level === 'warning' ? 'ring-1 ring-warning/50' : undefined}>
      <Card.Content className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm text-muted">{label}</span>
          {thresholds && <StatusDot status={DOT[level].status} label={DOT[level].label} size="sm" />}
        </div>
        <div className="flex items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-2xl font-semibold tracking-tight tabular-nums">
              {shown}
              {unit && <span className="ms-1 text-sm font-normal text-muted">{unit}</span>}
            </span>
            {trend !== undefined && <Trending value={trend} invert={invert} size="sm" />}
          </div>
          {data && <Sparkline data={data} color={level === 'critical' ? 'var(--danger)' : slot} type="area" width={112} height={40} aria-label={`${label} trend`} />}
        </div>
        {(href || footer) && (
          <div className="flex items-center justify-between border-t border-separator pt-2 text-xs text-muted">
            <span>{footer}</span>
            {href && (
              <Link href={href} className="text-xs">
                View {label.toLowerCase()}
              </Link>
            )}
          </div>
        )}
      </Card.Content>
    </Card>
  )
}
