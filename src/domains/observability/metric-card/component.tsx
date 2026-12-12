'use client'

import type { ReactNode } from 'react'
import { Card, Link } from '@heroui/react'
import { Sparkline } from '../../../composites/sparkline/component'
import { StatusDot } from '../../../composites/status-dot/component'
import { Trending } from '../../../composites/trending/component'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

export type MetricCardStatus = 'ok' | 'warning' | 'critical' | 'unknown'

export interface MetricCardProps extends DomProps {
  label: string
  /** null or undefined: no data yet (a query that returned nothing). The card shows "—" and never a status from it. */
  value: number | null | undefined
  unit?: string
  precision?: number
  /** Recent values for the sparkline (oldest first); null gaps are skipped. */
  data?: (number | null)[]
  /** Change vs the previous period, in percent. */
  trend?: number
  /** Lower is better (latency, error rate): flips the trend colour. */
  invert?: boolean
  /**
   * The status decided outside the card: by your alert rules, an SLO service, the backend. When you pass it the card
   * shows exactly this and does not look at `thresholds`. Prefer it whenever the status already exists somewhere else.
   */
  status?: MetricCardStatus
  /** Words for the status dot instead of Healthy / Warning / Critical / No data: "Firing", "SLO breached". */
  statusLabel?: string
  /**
   * Warning and critical limits. Without `status`, the card derives a status from them (kept for older code). With
   * `status`, they are only shown as text under the value, so readers see the limits the status came from.
   */
  thresholds?: { warning: number; critical: number }
  /** Palette slot for the sparkline. */
  slot?: number
  /** Where "View" goes, e.g. the metric explorer. */
  href?: string
  footer?: ReactNode
  className?: string
}

/** The status from thresholds, used only when no `status` is passed. Respects `invert`; no value means no status. */
export function metricLevel(v: number | null | undefined, t: MetricCardProps['thresholds'], invert?: boolean): MetricCardStatus {
  if (v === null || v === undefined || Number.isNaN(v)) return 'unknown'
  if (!t) return 'ok'
  const past = (limit: number) => (invert ? v >= limit : v <= limit)
  return past(t.critical) ? 'critical' : past(t.warning) ? 'warning' : 'ok'
}

const DOT = { ok: 'success', warning: 'warning', critical: 'error', unknown: 'offline' } as const
const RING: Record<MetricCardStatus, string | undefined> = { critical: 'ring-1 ring-danger/50', warning: 'ring-1 ring-warning/50', ok: undefined, unknown: undefined }

/**
 * A KPI card for a metric (Datadog query value / Grafana stat): value with unit, change vs last period, a status
 * (passed in, or derived from warning and critical thresholds), and a sparkline of the recent trend.
 */
export function MetricCard({ label, value, unit, precision = 1, data, trend, invert, status, statusLabel, thresholds, slot = 0, href, footer, className, ...rest }: MetricCardProps) {
  const { number, t } = useKitI18n()
  const empty = value === null || value === undefined || Number.isNaN(value)
  const level: MetricCardStatus = status ?? (thresholds ? metricLevel(value, thresholds, invert) : 'ok')
  const hasDot = status !== undefined || thresholds !== undefined
  const fmt = (v: number) => number(v, { maximumFractionDigits: precision, minimumFractionDigits: precision })
  const points = data?.filter((d): d is number => d !== null && d !== undefined && !Number.isNaN(d))
  const ring = RING[level]
  return (
    <Card {...rest} className={[ring, className].filter(Boolean).join(' ') || undefined}>
      <Card.Content className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm text-muted">{label}</span>
          {hasDot && <StatusDot status={DOT[level]} label={statusLabel ?? t(`metricCard.${level}`)} size="sm" pulse={false} />}
        </div>
        <div className="flex items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-2xl font-semibold tracking-tight tabular-nums">
              {empty ? (
                <>
                  <span aria-hidden>—</span>
                  <span className="sr-only">{t('metricCard.noData')}</span>
                </>
              ) : (
                fmt(value)
              )}
              {unit && !empty && <span className="ms-1 text-sm font-normal text-muted">{unit}</span>}
            </span>
            {trend !== undefined && !empty && <Trending value={trend} invert={invert} size="sm" />}
            {status !== undefined && thresholds && (
              <span className="text-xs text-muted tabular-nums">
                {t('metricCard.limits', { warning: `${fmt(thresholds.warning)}${unit ? ` ${unit}` : ''}`, critical: `${fmt(thresholds.critical)}${unit ? ` ${unit}` : ''}` })}
              </span>
            )}
          </div>
          {points && points.length > 1 && (
            <Sparkline data={points} color={level === 'critical' ? 'var(--danger)' : slot} type="area" width={112} height={40} aria-label={t('metricCard.trend', { label })} />
          )}
        </div>
        {(href || footer) && (
          <div className="flex items-center justify-between border-t border-separator pt-2 text-xs text-muted">
            <span>{footer}</span>
            {href && (
              <Link href={href} className="text-xs">
                {t('metricCard.view', { label: label.toLowerCase() })}
              </Link>
            )}
          </div>
        )}
      </Card.Content>
    </Card>
  )
}
