'use client'

import type { ComponentType, ReactNode } from 'react'
import { Avatar } from '@heroui/react'
import { ArrowUturnCcwLeft, Bell, CircleCheck, CircleExclamation, Comment, Hand, Rocket } from '@gravity-ui/icons'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

export type IncidentEventKind = 'detected' | 'alert' | 'acknowledged' | 'comment' | 'deploy' | 'rollback' | 'mitigated' | 'resolved'

export interface IncidentEvent {
  id: string
  kind: IncidentEventKind
  time: Date
  title: ReactNode
  /** Person or system. */
  actor?: { name: string; initials: string }
  body?: ReactNode
}

export interface IncidentTimelineProps extends DomProps {
  events: IncidentEvent[]
  /** Show time to acknowledge, mitigate and resolve above the list. */
  showSummary?: boolean
  'aria-label'?: string
}

const KIND: Record<IncidentEventKind, { icon: ComponentType<{ className?: string }>; tone: string; label: string }> = {
  detected: { icon: CircleExclamation, tone: 'var(--danger)', label: 'Detected' },
  alert: { icon: Bell, tone: 'var(--warning)', label: 'Alert' },
  acknowledged: { icon: Hand, tone: 'var(--accent)', label: 'Acknowledged' },
  comment: { icon: Comment, tone: 'var(--muted)', label: 'Comment' },
  deploy: { icon: Rocket, tone: 'var(--chart-7)', label: 'Deploy' },
  rollback: { icon: ArrowUturnCcwLeft, tone: 'var(--chart-2)', label: 'Rollback' },
  mitigated: { icon: CircleCheck, tone: 'var(--warning)', label: 'Mitigated' },
  resolved: { icon: CircleCheck, tone: 'var(--success)', label: 'Resolved' },
}

export function duration(ms: number) {
  const m = Math.round(ms / 60000)
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`
}

/**
 * An incident's story from detection to resolution (PagerDuty / incident.io timeline): typed events with
 * icons, who did what and when, the gap since the previous event, and MTTA / MTTM / MTTR on top.
 */
export function IncidentTimeline({ events, showSummary = true, 'aria-label': ariaLabel, ...rest }: IncidentTimelineProps) {
  const { time: fmt, t } = useKitI18n()
  const dur = (ms: number) => {
    const m = Math.round(ms / 60000)
    return m < 60 ? t('duration.min', { m }) : t('duration.hmin', { h: Math.floor(m / 60), m: m % 60 })
  }
  const list = [...events].sort((a, b) => a.time.getTime() - b.time.getTime())
  const start = list.find((e) => e.kind === 'detected')?.time ?? list[0]?.time
  const at = (k: IncidentEventKind) => list.find((e) => e.kind === k)?.time
  const since = (d?: Date) => (start && d ? dur(d.getTime() - start.getTime()) : '—')
  const stats = [
    { label: t('incident.tta'), value: since(at('acknowledged')) },
    { label: t('incident.ttm'), value: since(at('mitigated')) },
    { label: t('incident.ttr'), value: since(at('resolved')) },
  ]

  return (
    <div {...rest} className="flex flex-col gap-5">
      {showSummary && (
        <dl className="grid grid-cols-3 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-surface-secondary px-3 py-2.5">
              <dt className="text-xs text-muted">{s.label}</dt>
              <dd className="text-lg font-semibold tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <ol aria-label={ariaLabel ?? t('incident.timeline')} className="flex flex-col">
        {list.map((e, i) => {
          const k = KIND[e.kind]
          const prev = list[i - 1]
          return (
            <li key={e.id} className="relative flex gap-3 pb-5 last:pb-0">
              {i < list.length - 1 && <span className="absolute start-[15px] top-8 bottom-0 w-px bg-separator" aria-hidden />}
              <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full" style={{ background: `color-mix(in oklch, ${k.tone} 16%, var(--surface))`, color: k.tone }} aria-hidden>
                <k.icon className="size-4" />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1 pt-1">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-sm font-medium">
                    <span className="sr-only">{t(`incident.kind.${e.kind}`)}: </span>
                    {e.title}
                  </span>
                  <time dateTime={e.time.toISOString()} className="text-xs text-muted tabular-nums">
                    {fmt(e.time)}
                  </time>
                  {prev && <span className="text-xs text-muted">+{dur(e.time.getTime() - prev.time.getTime())}</span>}
                </div>
                {e.actor && (
                  <span className="flex items-center gap-1.5 text-xs text-muted">
                    <Avatar size="sm" className="size-5" aria-hidden>
                      <Avatar.Fallback className="text-[9px]">{e.actor.initials}</Avatar.Fallback>
                    </Avatar>
                    {e.actor.name}
                  </span>
                )}
                {e.body && <div className="rounded-xl border border-separator px-3 py-2 text-sm text-muted">{e.body}</div>}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
