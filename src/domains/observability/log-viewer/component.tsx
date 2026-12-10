'use client'

import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Button, Switch } from '@heroui/react'
import { ArrowDownToLine, ChevronRight } from '@gravity-ui/icons'
import { StatusDot, type StatusKind } from '../../../composites/status-dot/component'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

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
  /**
   * Draw only the lines in view (plus a margin) once there are more than this many, so a live tail of tens of
   * thousands of lines stays smooth. `false` always draws every line.
   */
  virtualize?: number | false
}

/** Height of a collapsed, unwrapped line (py-1 + text-xs leading): the first guess before a line is measured. */
const ROW = 24
const OVERSCAN = 400

/** Index of the last offset not past `y` (offsets ascending). */
function indexAt(offsets: number[], y: number) {
  let lo = 0
  let hi = offsets.length - 1
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (offsets[mid] <= y) lo = mid
    else hi = mid - 1
  }
  return lo
}

const LEVEL: Record<LogLevel, StatusKind> = { ERROR: 'error', WARN: 'warning', INFO: 'info', DEBUG: 'offline' }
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
export function LogViewer({ lines, highlight, follow, onOpenTrace, maxHeight = 480, 'aria-label': ariaLabel, toolbar, virtualize = 300, ...rest }: LogViewerProps) {
  const { t, time } = useKitI18n()
  const fmt = (d: Date) => time(d, { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + '.' + String(d.getMilliseconds()).padStart(3, '0')
  const [wrap, setWrap] = useState(false)
  const [open, setOpen] = useState<Set<string>>(new Set())
  const [away, setAway] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  // Windowing: measured heights per line id (expanded or wrapped lines are taller), the scroll position and the
  // viewport height decide which lines are drawn; spacers above and below keep the scrollbar true to the whole log.
  // Only heights that differ from ROW are kept, and ids that left the log are dropped, so a long live tail with
  // wrapping on does not grow the map without end.
  const [heights, setHeights] = useState<ReadonlyMap<string, number>>(() => new Map())
  const [scrollTop, setScrollTop] = useState(0)
  const [viewport, setViewport] = useState(maxHeight)
  const windowed = virtualize !== false && lines.length > virtualize

  const offsets: number[] = []
  let total = 0
  if (windowed) {
    for (const l of lines) {
      offsets.push(total)
      total += heights.get(l.id) ?? ROW
    }
  }
  const first = windowed ? indexAt(offsets, Math.max(0, scrollTop - OVERSCAN)) : 0
  const last = windowed ? indexAt(offsets, scrollTop + viewport + OVERSCAN) : lines.length - 1
  const shown = windowed ? lines.slice(first, last + 1) : lines
  const before = windowed ? offsets[first] ?? 0 : 0
  const after = windowed ? total - (offsets[last] ?? 0) - (heights.get(lines[last]?.id) ?? ROW) : 0

  useEffect(() => {
    const el = box.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => setViewport(el.clientHeight || maxHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [maxHeight])

  // Measure the drawn lines after each draw of a new window or content; store only real changes.
  useLayoutEffect(() => {
    if (!windowed || !box.current) return
    const found = new Map<string, number>()
    box.current.querySelectorAll<HTMLElement>('[data-line]').forEach((el) => found.set(el.dataset.line!, el.offsetHeight))
    // Reading the DOM after layout and storing it is what this effect is for.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHeights((prev) => {
      let next: Map<string, number> | null = null
      const edit = () => (next ??= new Map(prev))
      for (const [id, h] of found) {
        const known = prev.get(id) ?? ROW
        if (!h || Math.abs(known - h) <= 0.5) continue
        if (Math.abs(h - ROW) <= 0.5) edit().delete(id)
        else edit().set(id, h)
      }
      // Forget lines that have left the log, so the map never holds more entries than the log has lines.
      if ((next ?? prev).size > lines.length) {
        const live = new Set(lines.map((l) => l.id))
        for (const id of (next ?? prev).keys()) if (!live.has(id)) edit().delete(id)
      }
      return next ?? prev
    })
  }, [windowed, lines, first, last, wrap, open])

  useEffect(() => {
    if (follow && !away && box.current) box.current.scrollTop = box.current.scrollHeight
  }, [lines, follow, away, total])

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
        <Switch
          isSelected={wrap}
          onChange={(v) => {
            // Wrapping changes every height: measure again from scratch.
            setHeights(new Map())
            setWrap(v)
          }}
          size="sm"
          className="ms-auto"
        >
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            {t('log.wrap')}
          </Switch.Content>
        </Switch>
      </div>
      <div className="relative">
        <div
          ref={box}
          role="log"
          aria-label={ariaLabel ?? t('log.lines')}
          aria-live={follow ? 'polite' : 'off'}
          tabIndex={0}
          onScroll={(e) => {
            const el = e.currentTarget
            setAway(el.scrollHeight - el.scrollTop - el.clientHeight > 40)
            if (windowed) setScrollTop(el.scrollTop)
          }}
          className="overflow-auto rounded-2xl border border-separator bg-surface-secondary/60 py-1 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-focus"
          style={{ maxHeight }}
        >
          {before > 0 && <div style={{ height: before }} aria-hidden />}
          {shown.map((l) => {
            const expanded = open.has(l.id)
            return (
              <div key={l.id} data-line={l.id} className={`border-s-2 ${l.level === 'ERROR' ? 'border-danger bg-danger/5' : l.level === 'WARN' ? 'border-warning' : 'border-transparent'}`}>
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
          {after > 0 && <div style={{ height: after }} aria-hidden />}
          {lines.length === 0 && <p className="px-3 py-6 text-center text-muted">{t('log.empty')}</p>}
        </div>
        {follow && away && (
          <Button size="sm" className="absolute end-3 bottom-3 shadow-overlay" onPress={() => box.current && (box.current.scrollTop = box.current.scrollHeight)}>
            <ArrowDownToLine />
            {t('log.jumpToLatest')}
          </Button>
        )}
      </div>
    </div>
  )
}
