'use client'

import { ListBox } from '@heroui/react'
import { Sparkline } from '../../../composites/sparkline/component'
import { StatusDot } from '../../../composites/status-dot/component'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

export interface ServiceHealth {
  id: string
  name: string
  status: 'operational' | 'degraded' | 'outage'
  uptime: number
  /** p95 latency in ms; 0 when down. */
  p95: number
  errorRate: number
  /** Recent error rate or latency values for the trend. */
  trend?: number[]
  owner?: string
}

export interface ServiceHealthListProps extends DomProps {
  services: ServiceHealth[]
  onOpen?: (id: string) => void
  /** Compact rows (dashboard cards) hide the trend and error rate. */
  compact?: boolean
  'aria-label'?: string
}

const DOT = { operational: 'success', degraded: 'warning', outage: 'error' } as const
const RANK = { outage: 0, degraded: 1, operational: 2 }

/**
 * Services at a glance (Datadog service list / Statuspage components): worst first, with status, uptime,
 * p95 and error rate, and a small trend. Rows are options in a HeroUI ListBox, so they are keyboard-selectable.
 */
export function ServiceHealthList({ services, onOpen, compact, 'aria-label': ariaLabelIn, ...rest }: ServiceHealthListProps) {
  const { t } = useKitI18n()
  const ariaLabel = ariaLabelIn ?? t('services.label')
  const sorted = [...services].sort((a, b) => RANK[a.status] - RANK[b.status] || b.errorRate - a.errorRate)
  return (
    <ListBox {...rest} aria-label={ariaLabel} selectionMode="none" onAction={(k) => onOpen?.(String(k))} className="flex flex-col gap-1 p-0">
      {sorted.map((s) => (
        <ListBox.Item
          key={s.id}
          id={s.id}
          textValue={`${s.name}, ${s.status}, ${s.uptime}% uptime, ${s.p95 ? `p95 ${s.p95} ms` : 'down'}`}
          className="flex items-center gap-3 rounded-xl px-2 py-2"
        >
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium">{s.name}</span>
            <span className="text-xs text-muted tabular-nums">
              {s.uptime}% · {s.p95 ? `${s.p95} ms p95` : 'down'}
              {!compact && ` · ${s.errorRate}% errors`}
              {!compact && s.owner && ` · ${s.owner}`}
            </span>
          </span>
          {!compact && s.trend && <Sparkline data={s.trend} color={s.status === 'operational' ? 2 : s.status === 'degraded' ? 'var(--warning)' : 'var(--danger)'} width={80} height={24} aria-label={`${s.name} trend`} />}
          <StatusDot status={DOT[s.status]} label={s.status} size="sm" variant="badge" />
        </ListBox.Item>
      ))}
    </ListBox>
  )
}
