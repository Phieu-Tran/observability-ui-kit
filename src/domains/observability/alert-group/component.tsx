'use client'

import { useState, type ReactNode } from 'react'
import { Button, Card, Chip, Link, Tooltip } from '@heroui/react'
import { BellSlash, Check } from '@gravity-ui/icons'
import { StatusDot } from '../../../composites/status-dot/component'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

export type AlertGroupSeverity = 'critical' | 'warning' | 'info'

export interface AlertGroupAlert {
  id: string
  labels: Record<string, string>
  summary?: string
  /** When it started firing. For a pending alert, when the condition first held (or pass `activeAt`). */
  startsAt: Date | string
  /**
   * active = firing. pending = the condition holds but not yet for the rule's `for` (Prometheus pending): listed with
   * its own dot and how long it has waited. Silenced (acknowledged) and inhibited alerts stay listed, dimmed, with the reason.
   */
  state?: 'active' | 'pending' | 'silenced' | 'inhibited'
  /** The value that broke the rule, already formatted: "97.3 %", "1.2 s". */
  value?: ReactNode
  /** When the condition first held (Prometheus `activeAt`); a pending alert counts from here. Defaults to `startsAt`. */
  activeAt?: Date | string
  /** The rule's hold time ("5m", "1h30m", or ms): a pending alert shows "2 m / 5 m". */
  for?: string | number
  /** "Mai Tran: print spooler disabled on purpose · ends in 42 m". */
  reason?: ReactNode
  /** Where the alert's object lives (host page, endpoint). */
  href?: string
}

export interface AlertGroupProps extends DomProps {
  /** Usually the alertname, or the value of the label the page groups by. */
  title: ReactNode
  severity?: AlertGroupSeverity
  alerts: AlertGroupAlert[]
  /** Labels left out of the per-alert and footer pills (title label, env…). */
  hideLabels?: string[]
  /** Fires per hour over the last 24 h, oldest first (karma's history strip). */
  history?: number[]
  /** One click: silence the group for a short time. */
  onAck?: () => void
  /** Open a silence editor for the group. */
  onSilence?: () => void
  /** How many alerts show before "Show all". */
  maxShown?: number
  now?: number
  className?: string
}

const SEV_DOT = { critical: 'error', warning: 'warning', info: 'info' } as const

/** "5m", "1h30m", "90s", "2d" or milliseconds → milliseconds (Prometheus duration syntax). NaN when it cannot be read. */
export function parseDuration(d: string | number) {
  if (typeof d === 'number') return d
  const unit: Record<string, number> = { ms: 1, s: 1e3, m: 6e4, h: 36e5, d: 864e5, w: 6048e5, y: 31536e6 }
  const parts = [...d.trim().matchAll(/(\d+(?:\.\d+)?)(ms|s|m|h|d|w|y)/g)]
  if (!parts.length || parts.map((p) => p[0]).join('') !== d.trim()) return NaN
  return parts.reduce((sum, p) => sum + Number(p[1]) * unit[p[2]], 0)
}

/** "5 m", "1 h 30 m", "45 s": like `since`, for a length of time. */
export function formatSpan(ms: number) {
  if (ms < 60_000) return `${Math.max(0, Math.round(ms / 1000))} s`
  return since(0, ms)
}

/** "47 m", "2 h 12 m", "3 d". */
export function since(start: Date | string | number, now = Date.now()) {
  const m = Math.max(0, Math.round((now - new Date(start).getTime()) / 60_000))
  if (m < 60) return `${m} m`
  if (m < 24 * 60) return `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} m` : ''}`
  return `${Math.floor(m / (24 * 60))} d`
}

/** Labels whose value is the same on every alert. */
export function commonLabels(alerts: { labels: Record<string, string> }[]) {
  if (!alerts.length) return {}
  return Object.fromEntries(Object.entries(alerts[0].labels).filter(([k, v]) => alerts.every((a) => a.labels[k] === v)))
}

function Pill({ name, value, muted }: { name: string; value: string; muted?: boolean }) {
  return (
    <Chip size="sm" variant="soft" className={`max-w-full font-mono text-[11px] ${muted ? 'opacity-80' : ''}`}>
      <span className="truncate">
        <span className="text-muted">{name}=</span>
        {value}
      </span>
    </Chip>
  )
}

/** 24 cells, one per hour, darker when the alert fired more (one hue: it is a count, not a status). */
export function HourStrip({ counts, label }: { counts: number[]; label: string }) {
  const max = Math.max(1, ...counts)
  const total = counts.reduce((a, b) => a + b, 0)
  return (
    <span className="flex items-center gap-2" role="img" aria-label={`${label}: fired ${total} times in 24 hours`}>
      <span className="flex h-3 gap-px" aria-hidden>
        {counts.map((c, i) => (
          <span key={i} className="w-1.5 rounded-[2px]" style={{ background: c ? `color-mix(in srgb, var(--accent) ${Math.round(25 + (c / max) * 75)}%, var(--surface))` : 'var(--default)' }} />
        ))}
      </span>
      <span className="text-[11px] text-muted tabular-nums">{total}× 24 h</span>
    </span>
  )
}

/**
 * Alerts that share labels, as one card (karma): the shared labels sit in the footer, each alert shows only what
 * differs; one click acknowledges the whole group with a short silence. Silenced and inhibited alerts stay visible.
 */
export function AlertGroup({ title, severity = 'warning', alerts, hideLabels = [], history, onAck, onSilence, maxShown = 5, now: nowProp, className, ...rest }: AlertGroupProps) {
  const { locale, t } = useKitI18n()
  const [all, setAll] = useState(false)
  // Read the clock once per mount, not on every render.
  const [mountedAt] = useState(() => Date.now())
  const now = nowProp ?? mountedAt
  // One alert has nothing to compare with: its labels stay on the row, no footer.
  const shared = alerts.length > 1 ? commonLabels(alerts) : {}
  const hidden = new Set([...hideLabels, ...Object.keys(shared)])
  const active = alerts.filter((a) => (a.state ?? 'active') === 'active').length
  const pending = alerts.filter((a) => a.state === 'pending').length
  const shown = all ? alerts : alerts.slice(0, maxShown)
  const name = typeof title === 'string' ? title : t('alertGroup.name')
  return (
    <Card {...rest} className={className}>
      <Card.Header className="flex flex-col gap-1.5">
        {/* The name keeps its width; on a narrow card the buttons move to the next line instead of eating it. */}
        <div className="flex flex-wrap items-center gap-2">
          <StatusDot status={active ? SEV_DOT[severity] : pending ? 'pending' : 'offline'} label={null} size="sm" pulse={false} />
          <Card.Title className="max-w-[calc(100%-5rem)] truncate font-mono text-sm">{title}</Card.Title>
          <Chip size="sm" variant="soft" aria-label={t('alertGroup.count', { total: alerts.length, active })}>
            {active < alerts.length ? t('alertGroup.of', { active, total: alerts.length }) : alerts.length}
          </Chip>
          {pending > 0 && (
            <Chip size="sm" variant="soft" color="accent">
              {t('alertGroup.pendingCount', { count: pending })}
            </Chip>
          )}
        {(onAck || onSilence) && active > 0 && (
          <div className="ms-auto flex shrink-0 items-center gap-1">
            {onAck && (
              <Tooltip delay={300}>
                <Button size="sm" variant="secondary" onPress={onAck} aria-label={t('alertGroup.ackLabel', { name })}>
                  <Check />
                  {t('alertGroup.ack')}
                </Button>
                <Tooltip.Content>{t('alertGroup.ackHint')}</Tooltip.Content>
              </Tooltip>
            )}
            {onSilence && (
              <Button size="sm" variant="ghost" onPress={onSilence} aria-label={t('alert.silenceTitle', { title: name })}>
                <BellSlash />
                {t('alert.silence')}
              </Button>
            )}
          </div>
        )}
        </div>
        {history && <HourStrip counts={history} label={name} />}
      </Card.Header>
      <Card.Content className="flex flex-col gap-0">
        <ul className="flex flex-col divide-y divide-separator" aria-label={t('alertGroup.alerts', { name })}>
          {shown.map((a) => {
            const st = a.state ?? 'active'
            const own = Object.entries(a.labels).filter(([k]) => !hidden.has(k))
            const since0 = st === 'pending' ? (a.activeAt ?? a.startsAt) : a.startsAt
            const hold = a.for === undefined ? NaN : parseDuration(a.for)
            const waited = Math.max(0, now - new Date(since0).getTime())
            return (
              <li key={a.id} className={`flex flex-col gap-1 py-2.5 first:pt-0 last:pb-0 ${st === 'active' || st === 'pending' ? '' : 'opacity-70'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-wrap items-center gap-1">
                    {own.map(([k, v]) => (
                      <Pill key={k} name={k} value={v} />
                    ))}
                  </div>
                  <span className="flex shrink-0 items-center gap-2 text-xs text-muted tabular-nums">
                    {a.value !== undefined && (
                      <span className="font-mono text-foreground">
                        <span className="sr-only">{t('alertGroup.value')} </span>
                        {a.value}
                      </span>
                    )}
                    {st === 'pending' ? (
                      <span title={new Date(since0).toLocaleString(locale)}>
                        <span aria-hidden>{Number.isNaN(hold) ? formatSpan(waited) : `${formatSpan(waited)} / ${formatSpan(hold)}`}</span>
                        <span className="sr-only">
                          {Number.isNaN(hold) ? t('alertGroup.pendingFor', { time: formatSpan(waited) }) : t('alertGroup.pendingOf', { time: formatSpan(waited), hold: formatSpan(hold) })}
                        </span>
                      </span>
                    ) : (
                      <span title={new Date(a.startsAt).toLocaleString(locale)}>{since(a.startsAt, now)}</span>
                    )}
                  </span>
                </div>
                {a.summary && <p className="text-sm">{a.href ? <Link href={a.href}>{a.summary}</Link> : a.summary}</p>}
                {st === 'pending' && (
                  <p className="flex items-center gap-1.5 text-xs text-muted">
                    <StatusDot status="pending" label={t('alertGroup.pending')} size="sm" pulse={false} />
                    {!Number.isNaN(hold) && <span className="min-w-0">{t('alertGroup.firesIn', { time: formatSpan(Math.max(0, hold - waited)) })}</span>}
                    {a.reason && <span className="min-w-0">{a.reason}</span>}
                  </p>
                )}
                {(st === 'silenced' || st === 'inhibited') && (
                  <p className="flex items-center gap-1.5 text-xs text-muted">
                    <StatusDot status="offline" label={st === 'silenced' ? t('alertGroup.silenced') : t('alertGroup.inhibited')} size="sm" pulse={false} />
                    {a.reason && <span className="min-w-0">{a.reason}</span>}
                  </p>
                )}
              </li>
            )
          })}
        </ul>
        {alerts.length > maxShown && (
          <Button size="sm" variant="ghost" className="mt-2 self-start" onPress={() => setAll((v) => !v)}>
            {all ? t('alertGroup.showFewer') : t('alertGroup.showAll', { count: alerts.length })}
          </Button>
        )}
      </Card.Content>
      {Object.keys(shared).filter((k) => !hideLabels.includes(k)).length > 0 && (
        <Card.Footer className="flex flex-wrap gap-1 border-t border-separator pt-3">
          {Object.entries(shared)
            .filter(([k]) => !hideLabels.includes(k))
            .map(([k, v]) => (
              <Pill key={k} name={k} value={v} muted />
            ))}
        </Card.Footer>
      )}
    </Card>
  )
}
