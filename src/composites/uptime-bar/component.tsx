'use client'

import type { HTMLAttributes } from 'react'
import { Tooltip } from '@heroui/react'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

/**
 * A hover-only tooltip trigger: Tooltip.Trigger renders a focusable role="button"; inside a labelled image or a list
 * option that nests one interactive element in another (axe nested-interactive), so drop the role and tab stop.
 * The information is in the parent's accessible name already.
 */
const passive = (props: HTMLAttributes<HTMLDivElement>) => <div {...props} role={undefined} tabIndex={undefined} />


export interface UptimeBarProps extends DomProps {
  /** Availability per period (oldest first), 0 to 1. */
  data: number[]
  /** Name used in the summary, e.g. a service name. */
  name: string
  /** Text for each bar's tooltip; defaults to "N days ago: 99.95% available". */
  labelFor?: (index: number, value: number) => string
  /** At or above: green. */
  good?: number
  /** At or above (and below good): amber; below: red. */
  warn?: number
  height?: number
  /** Caption row: start label, overall percentage, end label. */
  showLegend?: boolean
  startLabel?: string
  endLabel?: string
  className?: string
}

/**
 * A row of availability bars (Atlassian / Tabler status page): one bar per day coloured by status,
 * a tooltip per bar, and one spoken summary for the whole row.
 */
export function UptimeBar({ data, name, labelFor, good = 0.999, warn = 0.95, height = 32, showLegend = true, startLabel, endLabel: endLabelIn, className, ...rest }: UptimeBarProps) {
  const { t } = useKitI18n()
  const endLabel = endLabelIn ?? t('uptime.today')
  const avg = data.length ? data.reduce((a, v) => a + v, 0) / data.length : 1
  const pct = (avg * 100).toFixed(2)
  const bad = data.filter((v) => v < warn).length
  const label = labelFor ?? ((i: number, v: number) => t('uptime.day', { day: data.length - 1 - i === 0 ? t('uptime.today') : t('uptime.daysAgo', { days: data.length - 1 - i }), pct: `${(v * 100).toFixed(2)}%` }))
  return (
    <div {...rest} className={`flex flex-col gap-1 ${className ?? ''}`}>
      <div
        className="flex items-stretch gap-px sm:gap-[2px]"
        style={{ height }}
        role="img"
        aria-label={`${name}: ${pct}% uptime over ${data.length} days${bad ? `, ${bad} day${bad === 1 ? '' : 's'} with an outage` : ''}`}
      >
        {data.map((v, i) => (
          <Tooltip key={i} delay={0} closeDelay={0}>
            {/* The trigger must be Tooltip.Trigger (a bare span never opens it). Out of the tab order: the bar's label already says it all. */}
            <Tooltip.Trigger render={passive} aria-hidden className={`min-w-px flex-1 rounded-[2px] ${v >= good ? 'bg-success' : v >= warn ? 'bg-warning' : 'bg-danger'}`} />
            <Tooltip.Content>
              <p className="text-xs">{label(i, v)}</p>
            </Tooltip.Content>
          </Tooltip>
        ))}
      </div>
      {showLegend && (
        <div className="flex justify-between text-xs text-muted">
          <span>{startLabel ?? t('uptime.daysAgo', { days: data.length })}</span>
          <span>{pct}% uptime</span>
          <span>{endLabel}</span>
        </div>
      )}
    </div>
  )
}
