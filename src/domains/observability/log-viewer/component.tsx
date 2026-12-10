'use client'

import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { Button, Switch } from '@heroui/react'
import { ArrowDownToLine, ChevronRight } from '@gravity-ui/icons'
import { StatusDot, type StatusKind } from '../../../composites/status-dot/component'
import type { DomProps } from '../../../composites/_dom/dom'

export type LogLevel = 'ERROR' | 'WARN' | 'INFO' | 'DEBUG'

export interface LogEntry {
  id: string
  time: Date
  level: LogLevel
  service: string
  message: string
  traceId?: string
  attributes?: Record<string, string | number | boolean>
}

export interface LogViewerProps extends DomProps {
  lines: LogEntry[]
  /** Text to highlight in messages (e.g. the current search). */
  highlight?: string
  /** Newest line last and keep scrolled to the bottom while true. */
  follow?: boolean
  onOpenTrace?: (traceId: string) => void
  maxHeight?: number
  'aria-label'?: string
  toolbar?: ReactNode
}

const LEVEL: Record<LogLevel, StatusKind> = { ERROR: 'error', WARN: 'warning', INFO: 'info', DEBUG: 'offline' }
const fmt = (d: Date) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + '.' + String(d.getMilliseconds()).padStart(3, '0')
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function mark(text: string, q?: string): ReactNode {
  if (!q?.trim()) return text
  return text.split(new RegExp(`(${esc(q.trim())})`, 'ig')).map((part, i) =>
    i % 2 ? (
      <mark key={i} className="rounded-sm bg-warning/35 px-0.5 text-current">
        {part}
      </mark>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )
}

/**
 * A terminal-style log stream (Grafana Loki / Datadog live tail): monospace lines with level, service and
 * highlighted matches; expand a line for its attributes and trace; wrap toggle; follow mode that sticks to
 * the newest line with a "Jump to latest" button when you scroll away.
 */
export function LogViewer({ lines, highlight, follow, onOpenTrace, maxHeight = 480, 'aria-label': ariaLabel = 'Log lines', toolbar, ...rest }: LogViewerProps) {
  const [wrap, setWrap] = useState(false)
  const [open, setOpen] = useState<Set<string>>(new Set())
  const [away, setAway] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (follow && !away && box.current) box.current.scrollTop = box.current.scrollHeight
  }, [lines, follow, away])

  const toggle = (id: string) =>
    setOpen((o) => {
      const n = new Set(o)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })

  return (
    <div {...rest} className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        {toolbar}
        <Switch isSelected={wrap} onChange={setWrap} size="sm" className="ms-auto">
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            Wrap lines
          </Switch.Content>
        </Switch>
      </div>
      <div className="relative">
        <div
          ref={box}
          role="log"
          aria-label={ariaLabel}
          aria-live={follow ? 'polite' : 'off'}
          tabIndex={0}
          onScroll={(e) => {
            const el = e.currentTarget
            setAway(el.scrollHeight - el.scrollTop - el.clientHeight > 40)
          }}
          className="overflow-auto rounded-2xl border border-separator bg-surface-secondary/60 py-1 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-focus"
          style={{ maxHeight }}
        >
          {lines.map((l) => {
            const expanded = open.has(l.id)
            return (
              <div key={l.id} className={`border-s-2 ${l.level === 'ERROR' ? 'border-danger bg-danger/5' : l.level === 'WARN' ? 'border-warning' : 'border-transparent'}`}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => toggle(l.id)}
                  className={`flex w-full items-start gap-3 px-3 py-1 text-start outline-none hover:bg-default/60 focus-visible:bg-default ${wrap ? '' : 'whitespace-nowrap'}`}
                >
                  <ChevronRight className={`mt-0.5 size-3 shrink-0 text-muted transition-transform rtl:-scale-x-100 ${expanded ? 'rotate-90' : ''}`} aria-hidden />
                  <time dateTime={l.time.toISOString()} className="shrink-0 text-muted tabular-nums">
                    {fmt(l.time)}
                  </time>
                  <span className="w-16 shrink-0">
                    <StatusDot status={LEVEL[l.level]} label={l.level} size="sm" />
                  </span>
                  <span className="w-28 shrink-0 truncate text-accent">{l.service}</span>
                  <span className={wrap ? 'break-all' : 'truncate'}>{mark(l.message, highlight)}</span>
                </button>
                {expanded && (
                  <div className="ms-9 mb-2 me-3 flex flex-col gap-2 rounded-xl border border-separator bg-surface p-3">
                    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
                      {Object.entries({ service: l.service, level: l.level, ...(l.traceId ? { trace_id: l.traceId } : {}), ...l.attributes }).map(([k, v]) => (
                        <div key={k} className="contents">
                          <dt className="text-muted">{k}</dt>
                          <dd className="break-all">{String(v)}</dd>
                        </div>
                      ))}
                    </dl>
                    {l.traceId && onOpenTrace && (
                      <Button size="sm" variant="secondary" className="self-start" onPress={() => onOpenTrace(l.traceId!)}>
                        Open trace {l.traceId}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
          {lines.length === 0 && <p className="px-3 py-6 text-center text-muted">No lines.</p>}
        </div>
        {follow && away && (
          <Button size="sm" className="absolute end-3 bottom-3 shadow-overlay" onPress={() => box.current && (box.current.scrollTop = box.current.scrollHeight)}>
            <ArrowDownToLine />
            Jump to latest
          </Button>
        )}
      </div>
    </div>
  )
}
