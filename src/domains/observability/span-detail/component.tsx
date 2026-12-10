'use client'

import type { ReactNode } from 'react'
import { DescriptionList } from '../../../composites/description-list/component'
import { StatusDot } from '../../../composites/status-dot/component'
import type { WaterfallSpan } from '../trace-waterfall/component'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

export interface SpanDetailProps extends DomProps {
  span: WaterfallSpan
  /** Whole trace duration in ms, for the share bar. */
  traceDuration: number
  /** Key/value tags such as http.method or db.statement. */
  attributes?: Record<string, string | number | boolean>
  /** Timed events inside the span (offsets in ms from the span start). */
  events?: { at: number; name: string }[]
  /** Error text shown when the span failed. */
  errorMessage?: string
  actions?: ReactNode
}

/**
 * Everything about one span (Jaeger span details): timing and share of the trace, status, attributes as
 * key/value rows in monospace, and in-span events on a mini timeline.
 */
export function SpanDetail({ span, traceDuration, attributes = {}, events = [], errorMessage, actions, ...rest }: SpanDetailProps) {
  const { t, number } = useKitI18n()
  const share = traceDuration ? (span.duration / traceDuration) * 100 : 0
  return (
    <section {...rest} aria-label={t('span.label', { name: span.name })} className="flex flex-col gap-4">
      <header className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col">
          <h3 className="truncate font-semibold">{span.name}</h3>
          <span className="text-sm text-muted">{span.service}</span>
        </div>
        {actions}
      </header>
      <div className="flex flex-col gap-1">
        <div className="flex justify-between text-xs text-muted">
          <span>{t('span.share')}</span>
          <span className="tabular-nums">{number(share / 100, { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 })}</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-default" aria-hidden>
          <div className={`h-full rounded-full ${span.error ? 'bg-danger' : 'bg-accent'}`} style={{ width: `${Math.max(1, share)}%` }} />
        </div>
      </div>
      <DescriptionList
        columns={1}
        size="sm"
        items={[
          { label: t('span.id'), value: <span className="font-mono">{span.id}</span> },
          { label: t('span.parent'), value: <span className="font-mono">{span.parent ?? t('span.root')}</span> },
          { label: t('span.start'), value: `${number(span.start, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ms` },
          { label: t('span.duration'), value: `${number(span.duration, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ms` },
          { label: t('span.status'), value: <StatusDot status={span.error ? 'error' : 'success'} label={span.error ? errorMessage ?? t('span.error') : t('span.ok')} size="sm" variant="badge" /> },
        ]}
      />
      {Object.keys(attributes).length > 0 && (
        <div className="flex flex-col gap-2">
          <h4 className="text-xs font-medium tracking-wide text-muted uppercase">{t('span.attributes')}</h4>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-xl bg-surface-secondary p-3 font-mono text-xs">
            {Object.entries(attributes).map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-muted">{k}</dt>
                <dd className="break-all">{String(v)}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {events.length > 0 && (
        <div className="flex flex-col gap-2">
          <h4 className="text-xs font-medium tracking-wide text-muted uppercase">{t('span.events')}</h4>
          <ol className="flex flex-col gap-1.5 text-sm">
            {events.map((e) => (
              <li key={e.name + e.at} className="flex items-center gap-2">
                <span className="w-16 shrink-0 text-xs text-muted tabular-nums">+{e.at.toFixed(1)} ms</span>
                <span className="size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                {e.name}
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  )
}
