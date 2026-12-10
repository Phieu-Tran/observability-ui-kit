'use client'

import { useMemo } from 'react'
import { Button } from '@heroui/react'
import { Sparkline } from '../../../composites/sparkline/component'
import type { LogEntry, LogLevel } from '../log-viewer/component'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

export interface LogPattern {
  template: string
  count: number
  level: LogLevel
  services: string[]
  /** Count per time bucket, oldest first. */
  trend: number[]
  first: Date
  last: Date
}

/**
 * The template of a log message: numbers, hex ids, durations, IPs and quoted values become <*>, so
 * "timeout after 3000ms on 10.0.1.4" and "timeout after 120ms on 10.0.3.9" are the same pattern.
 */
export function templateOf(message: string) {
  return message
    .replace(/"[^"]*"|'[^']*'/g, '<*>')
    .replace(/\b\d{1,3}(\.\d{1,3}){3}(:\d+)?\b/g, '<*>')
    .replace(/\b[0-9a-f]{8,}\b/gi, '<*>')
    .replace(/#?\d+(\.\d+)?(ms|s|%|MB|GB)?\b/g, '<*>')
    .replace(/(<\*>[\s/:]*){2,}/g, '<*> ')
    .trim()
}

const WORST: LogLevel[] = ['ERROR', 'WARN', 'INFO', 'DEBUG']

/** Groups lines into patterns, most frequent first; `buckets` slices the time range for each pattern's trend. */
export function findPatterns(lines: LogEntry[], buckets = 12): LogPattern[] {
  if (!lines.length) return []
  const t0 = Math.min(...lines.map((l) => l.time.getTime()))
  const t1 = Math.max(...lines.map((l) => l.time.getTime()))
  const span = Math.max(1, t1 - t0)
  const map = new Map<string, LogPattern>()
  for (const l of lines) {
    const key = templateOf(l.message)
    const p: LogPattern = map.get(key) ?? { template: key, count: 0, level: l.level, services: [] as string[], trend: Array<number>(buckets).fill(0), first: l.time, last: l.time }
    p.count++
    if (WORST.indexOf(l.level) < WORST.indexOf(p.level)) p.level = l.level
    if (!p.services.includes(l.service)) p.services.push(l.service)
    p.trend[Math.min(buckets - 1, Math.floor(((l.time.getTime() - t0) / span) * buckets))]++
    if (l.time < p.first) p.first = l.time
    if (l.time > p.last) p.last = l.time
    map.set(key, p)
  }
  return [...map.values()].sort((a, b) => b.count - a.count)
}

export interface LogPatternsProps extends DomProps {
  lines: LogEntry[]
  /** Filter the log view to one pattern. */
  onSelect?: (pattern: LogPattern) => void
  buckets?: number
  max?: number
  'aria-label'?: string
}

const LEVEL_TEXT: Record<LogLevel, string> = { ERROR: 'text-danger', WARN: 'text-warning', INFO: 'text-muted', DEBUG: 'text-muted' }

/**
 * Log lines folded into patterns (Grafana Logs Drilldown, Coroot): the template with variables as <*>, how many lines,
 * the share of all lines, a trend over the range and the services that log it. Errors stand out by level, not by colour alone.
 */
export function LogPatterns({ lines, onSelect, buckets = 12, max = 20, 'aria-label': ariaLabel, ...rest }: LogPatternsProps) {
  const { t } = useKitI18n()
  const patterns = useMemo(() => findPatterns(lines, buckets).slice(0, max), [lines, buckets, max])
  const total = lines.length || 1
  if (!patterns.length) return <p {...rest} className="py-8 text-center text-sm text-muted">{t('patterns.empty')}</p>
  return (
    <ul {...rest} className="flex flex-col divide-y divide-separator" aria-label={ariaLabel ?? t('patterns.label')}>
      {patterns.map((p) => (
        <li key={p.template} className="grid grid-cols-[4.5rem_1fr] items-center gap-x-3 gap-y-1 py-2.5 sm:grid-cols-[4.5rem_1fr_8rem_auto]">
          <span className="flex flex-col">
            <span className="font-mono text-sm font-medium tabular-nums">{p.count}</span>
            <span className="text-xs text-muted tabular-nums">{((p.count / total) * 100).toFixed(1)}%</span>
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-mono text-[13px] break-words">
              <span className={`me-2 text-[11px] font-semibold ${LEVEL_TEXT[p.level]}`}>{p.level}</span>
              {p.template.split('<*>').map((part, i) => (
                <span key={i}>
                  {i > 0 && <span className="rounded bg-default px-1 text-muted">&lt;*&gt;</span>}
                  {part}
                </span>
              ))}
            </span>
            <span className="truncate text-xs text-muted">{p.services.join(', ')}</span>
          </span>
          <Sparkline data={p.trend} type="bar" width={128} height={28} color={p.level === 'ERROR' ? 'var(--danger)' : p.level === 'WARN' ? 'var(--warning)' : 'var(--muted)'} aria-label={t('patterns.trend', { count: p.count, trend: p.trend.join(', ') })} className="hidden sm:block" />
          {onSelect && (
            <Button size="sm" variant="ghost" className="col-start-2 justify-self-start sm:col-start-auto" aria-label={t('patterns.showLabel', { count: p.count, pattern: p.template })} onPress={() => onSelect(p)}>
              {t('patterns.show')}
            </Button>
          )}
        </li>
      ))}
    </ul>
  )
}
