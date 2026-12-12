'use client'

import { Fragment, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { ToggleButton, ToggleButtonGroup } from '@heroui/react'
import { seriesColor } from '../_chart/core'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface GanttTask {
  id: string
  name: string
  /** "2026-03-02" or a Date; the task covers whole days from start to end. */
  start: string | Date
  end: string | Date
  /** 0–100, drawn inside the bar. */
  progress?: number
  /** Rows with the same group sit under one heading. */
  group?: string
  /** Ids of tasks that must finish first: an arrow is drawn from each. */
  dependsOn?: string[]
  /** A single day shown as a diamond (a release, a deadline). */
  milestone?: boolean
  /** Palette slot; default by group. */
  slot?: number
  /** Short text after the name in the list (an owner, a status). */
  meta?: ReactNode
}

export type GanttScale = 'day' | 'week' | 'month'

export interface GanttChartProps extends DomProps {
  tasks: GanttTask[]
  'aria-label'?: string
  scale?: GanttScale
  defaultScale?: GanttScale
  onScaleChange?: (s: GanttScale) => void
  /** Show the Day / Week / Month switch. Default true. */
  scaleToggle?: boolean
  /** Makes bars draggable (move, and resize from the end) and keyboard-editable; dates come back as Date (start of day). */
  onTaskChange?: (id: string, start: Date, end: Date) => void
  onTaskPress?: (task: GanttTask) => void
  /** The red line; default today. */
  today?: Date
  /** Range shown; default the tasks' range with some margin. */
  from?: Date
  to?: Date
  /** Width of the task list column, px. */
  listWidth?: number
  rowHeight?: number
  maxHeight?: number
  className?: string
}

const DAY = 86400000
const day0 = (d: string | Date) => {
  const x = typeof d === 'string' ? new Date(`${d.slice(0, 10)}T00:00:00`) : new Date(d)
  return new Date(x.getFullYear(), x.getMonth(), x.getDate())
}
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const diffDays = (a: Date, b: Date) => Math.round((day0(b).getTime() - day0(a).getTime()) / DAY)
const PX: Record<GanttScale, number> = { day: 36, week: 14, month: 4.5 }

/** Project schedule: tasks as bars on a time axis grouped in rows, progress, milestones, dependency arrows and a today line; drag or use the arrow keys to move and stretch tasks (Gantt in Jira, Monday, Asana). */
export function GanttChart({
  tasks,
  'aria-label': ariaLabel,
  scale: scaleProp,
  defaultScale = 'week',
  onScaleChange,
  scaleToggle = true,
  onTaskChange,
  onTaskPress,
  today = new Date(),
  from,
  to,
  listWidth = 220,
  rowHeight = 40,
  maxHeight = 520,
  className,
  ...rest
}: GanttChartProps) {
  const { t, date } = useKitI18n()
  const [scaleState, setScaleState] = useState(defaultScale)
  const scale = scaleProp ?? scaleState
  const setScale = (s: GanttScale) => {
    if (scaleProp === undefined) setScaleState(s)
    onScaleChange?.(s)
  }
  const px = PX[scale]
  const [drag, setDrag] = useState<{ id: string; mode: 'move' | 'end'; x: number; dx: number } | null>(null)
  const [announce, setAnnounce] = useState('')
  const scroller = useRef<HTMLDivElement>(null)
  const [rtl, setRtl] = useState(false)
  const [boxWidth, setBoxWidth] = useState(0)
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    setRtl(getComputedStyle(el).direction === 'rtl')
    const ro = new ResizeObserver(() => setBoxWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const range = useMemo(() => {
    const starts = tasks.map((tk) => day0(tk.start).getTime())
    const ends = tasks.map((tk) => day0(tk.end).getTime())
    const lo = from ? day0(from) : new Date(Math.min(...starts, day0(today).getTime()))
    const hi = to ? day0(to) : new Date(Math.max(...ends, day0(today).getTime()))
    const pad = scale === 'day' ? 3 : scale === 'week' ? 7 : 21
    let start = from ? lo : addDays(lo, -pad)
    // Weeks start on Monday and months on the 1st, so the header lines up.
    if (scale === 'week') start = addDays(start, -((start.getDay() + 6) % 7))
    if (scale === 'month') start = new Date(start.getFullYear(), start.getMonth(), 1)
    const end = to ? hi : addDays(hi, pad)
    // Without a fixed end, the timeline runs on to fill the box.
    const fill = to ? 0 : Math.ceil((boxWidth - listWidth) / PX[scale])
    return { start, days: Math.max(diffDays(start, end) + 1, fill) }
  }, [tasks, from, to, today, scale, boxWidth, listWidth])

  const width = range.days * px
  const xOf = (d: Date) => diffDays(range.start, d) * px

  // Rows: group headings, then their tasks, in the order given.
  const rows = useMemo(() => {
    const out: ({ kind: 'group'; name: string } | { kind: 'task'; task: GanttTask; slot: number })[] = []
    const groups = [...new Set(tasks.map((tk) => tk.group ?? ''))]
    groups.forEach((g, gi) => {
      if (g) out.push({ kind: 'group', name: g })
      tasks.filter((tk) => (tk.group ?? '') === g).forEach((tk) => out.push({ kind: 'task', task: tk, slot: tk.slot ?? gi }))
    })
    return out
  }, [tasks])
  const rowOf = new Map(rows.flatMap((r, i) => (r.kind === 'task' ? [[r.task.id, i] as const] : [])))

  // Scroll so today is in view the first time.
  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollLeft = Math.max(0, xOf(day0(today)) - el.clientWidth / 3)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scale])

  // Header: months over days / weeks.
  const header = useMemo(() => {
    const top: { label: string; x: number; w: number }[] = []
    const bottom: { label: string; x: number; w: number; weekend?: boolean }[] = []
    for (let i = 0; i < range.days; i++) {
      const d = addDays(range.start, i)
      if (i === 0 || d.getDate() === 1) top.push({ label: date(d, scale === 'month' ? { year: 'numeric' } : { month: 'long', year: 'numeric' }), x: i * px, w: 0 })
      if (scale === 'day') bottom.push({ label: String(d.getDate()), x: i * px, w: px, weekend: d.getDay() === 0 || d.getDay() === 6 })
      else if (scale === 'week' && (d.getDay() + 6) % 7 === 0) bottom.push({ label: date(d, { day: 'numeric', month: 'short' }), x: i * px, w: 7 * px })
      else if (scale === 'month' && d.getDate() === 1) bottom.push({ label: date(d, { month: 'short' }), x: i * px, w: new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() * px })
    }
    if (scale === 'month') {
      // Years on top in the month scale.
      top.length = 0
      for (let i = 0; i < range.days; i++) {
        const d = addDays(range.start, i)
        if (i === 0 || (d.getMonth() === 0 && d.getDate() === 1)) top.push({ label: String(d.getFullYear()), x: i * px, w: 0 })
      }
    }
    top.forEach((h, i) => (h.w = (top[i + 1]?.x ?? width) - h.x))
    return { top, bottom }
  }, [range, px, scale, width, date])

  const shifted = (tk: GanttTask) => {
    let s = day0(tk.start)
    let e = day0(tk.end)
    if (drag?.id === tk.id) {
      const n = Math.round(drag.dx / px)
      if (drag.mode === 'move') {
        s = addDays(s, n)
        e = addDays(e, n)
      } else e = addDays(e, Math.max(diffDays(e, s), n))
    }
    return { s, e }
  }
  const describe = (tk: GanttTask, s: Date, e: Date) =>
    tk.milestone
      ? t('gantt.milestone', { name: tk.name, date: date(s, { day: 'numeric', month: 'long' }) })
      : t('gantt.task', { name: tk.name, from: date(s, { day: 'numeric', month: 'short' }), to: date(e, { day: 'numeric', month: 'short' }), progress: tk.progress ?? 0 })

  const onKey = (e: KeyboardEvent, tk: GanttTask) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onTaskPress?.(tk)
      return
    }
    if (!onTaskChange || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
    e.preventDefault()
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl'
    const step = (e.key === 'ArrowRight') !== rtl ? 1 : -1
    const s = day0(tk.start)
    const en = day0(tk.end)
    if (e.shiftKey && !tk.milestone) {
      const ne = addDays(en, step)
      if (ne < s) return
      onTaskChange(tk.id, s, ne)
      setAnnounce(describe(tk, s, ne))
    } else {
      onTaskChange(tk.id, addDays(s, step), addDays(en, step))
      setAnnounce(describe(tk, addDays(s, step), addDays(en, step)))
    }
  }

  const startDrag = (e: ReactPointerEvent, tk: GanttTask, mode: 'move' | 'end') => {
    if (!onTaskChange || e.button !== 0) return
    e.stopPropagation()
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    setDrag({ id: tk.id, mode, x: e.clientX, dx: 0 })
  }
  const moveDrag = (e: ReactPointerEvent) => drag && setDrag({ ...drag, dx: (e.clientX - drag.x) * (getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1) })
  const endDrag = (tk: GanttTask) => {
    if (!drag || drag.id !== tk.id) return
    const { s, e } = shifted(tk)
    setDrag(null)
    if (Math.round(drag.dx / px) === 0) return onTaskPress?.(tk)
    onTaskChange?.(tk.id, s, e)
    setAnnounce(describe(tk, s, e))
  }

  const headerH = 52
  const todayX = xOf(day0(today)) + px / 2

  return (
    <div {...rest} className={`flex w-full flex-col gap-3 ${className ?? ''}`}>
      {scaleToggle && (
        <ToggleButtonGroup aria-label={t('gantt.scale')} selectionMode="single" disallowEmptySelection selectedKeys={new Set([scale])} onSelectionChange={(k) => setScale([...k][0] as GanttScale)} size="sm" className="self-end">
          {(['day', 'week', 'month'] as const).map((s, i) => (
            <ToggleButton key={s} id={s}>
              {i > 0 && <ToggleButtonGroup.Separator />}
              {t(`gantt.${s}` as 'gantt.day')}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      )}
      <div ref={scroller} className="relative overflow-auto rounded-2xl border border-separator bg-surface" style={{ maxHeight }} role="group" aria-label={ariaLabel ?? t('gantt.label')}>
        <div className="relative" style={{ width: listWidth + width }}>
          {/* Header */}
          <div className="sticky top-0 z-[3] flex border-b border-separator bg-surface-secondary text-xs text-muted" style={{ height: headerH }}>
            <div className="sticky start-0 z-[1] flex shrink-0 items-end border-e border-separator bg-surface-secondary px-3 pb-2 font-medium" style={{ width: listWidth }}>
              {t('gantt.taskColumn')}
            </div>
            <div className="relative shrink-0" style={{ width }} aria-hidden>
              {header.top.map((h) => (
                <span key={`t${h.x}`} className="absolute top-1.5 truncate border-s border-separator ps-1.5 font-medium text-foreground" style={{ insetInlineStart: h.x, width: h.w }}>
                  {h.label}
                </span>
              ))}
              {header.bottom.map((h) => (
                <span key={`b${h.x}`} className={`absolute bottom-1.5 truncate ps-1 ${h.weekend ? 'opacity-60' : ''} ${scale === 'day' ? 'text-center' : ''}`} style={{ insetInlineStart: h.x, width: h.w }}>
                  {h.label}
                </span>
              ))}
            </div>
          </div>
          {/* Rows */}
          <ul aria-label={t('gantt.tasks')}>
            {rows.map((r) => {
              if (r.kind === 'group') {
                return (
                  <li key={`g${r.name}`} className="flex border-b border-separator bg-surface-secondary/60" style={{ height: rowHeight - 8 }}>
                    <div className="sticky start-0 z-[1] flex items-center bg-surface-secondary px-3 text-xs font-semibold" style={{ width: listWidth }}>
                      {r.name}
                    </div>
                  </li>
                )
              }
              const tk = r.task
              const { s, e } = shifted(tk)
              const x = xOf(s)
              const w = Math.max(px, (diffDays(s, e) + 1) * px)
              const color = seriesColor(r.slot)
              const label = describe(tk, s, e)
              return (
                <li key={tk.id} className="flex border-b border-separator last:border-b-0" style={{ height: rowHeight }}>
                  <div className="sticky start-0 z-[2] flex min-w-0 shrink-0 items-center gap-2 border-e border-separator bg-surface px-3 text-sm" style={{ width: listWidth }}>
                    <span className="truncate">{tk.name}</span>
                    {tk.meta && <span className="ms-auto shrink-0 text-xs text-muted">{tk.meta}</span>}
                  </div>
                  <div className="relative shrink-0" style={{ width }}>
                    {tk.milestone ? (
                      <button
                        type="button"
                        aria-label={label}
                        className="absolute top-1/2 size-4 -translate-y-1/2 rotate-45 rounded-[3px] outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
                        style={{ insetInlineStart: x + px / 2 - 8, background: color, cursor: onTaskChange ? 'grab' : 'pointer' }}
                        onKeyDown={(ev) => onKey(ev, tk)}
                        onPointerDown={(ev) => startDrag(ev, tk, 'move')}
                        onPointerMove={moveDrag}
                        onPointerUp={() => endDrag(tk)}
                        onClick={(ev) => !onTaskChange && (ev.preventDefault(), onTaskPress?.(tk))}
                      />
                    ) : (
                      <div
                        role="button"
                        tabIndex={0}
                        aria-label={label}
                        aria-keyshortcuts={onTaskChange ? 'ArrowLeft ArrowRight Shift+ArrowLeft Shift+ArrowRight' : undefined}
                        className={`group/bar absolute top-1/2 flex h-6 -translate-y-1/2 items-center overflow-hidden rounded-lg text-xs font-medium outline-none select-none focus-visible:ring-2 focus-visible:ring-focus ${drag?.id === tk.id ? 'shadow-overlay' : ''}`}
                        style={{ insetInlineStart: x + 2, width: w - 4, background: `color-mix(in oklab, ${color} 22%, var(--surface))`, boxShadow: `inset 0 0 0 1px ${color}`, cursor: onTaskChange ? (drag ? 'grabbing' : 'grab') : onTaskPress ? 'pointer' : undefined, touchAction: onTaskChange ? 'none' : undefined }}
                        onKeyDown={(ev) => onKey(ev, tk)}
                        onPointerDown={(ev) => startDrag(ev, tk, 'move')}
                        onPointerMove={moveDrag}
                        onPointerUp={() => endDrag(tk)}
                        onClick={() => !onTaskChange && onTaskPress?.(tk)}
                      >
                        <span className="absolute inset-y-0 start-0" style={{ width: `${tk.progress ?? 0}%`, background: color, opacity: 0.55 }} aria-hidden />
                        {w > 60 && <span className="relative truncate px-2 text-foreground">{tk.name}</span>}
                        {onTaskChange && (
                          <span
                            aria-hidden
                            className="absolute inset-y-0 end-0 w-2 cursor-ew-resize rounded-e-lg opacity-0 group-hover/bar:opacity-100"
                            style={{ background: color }}
                            onPointerDown={(ev) => startDrag(ev, tk, 'end')}
                            onPointerMove={moveDrag}
                            onPointerUp={() => endDrag(tk)}
                          />
                        )}
                      </div>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
          {/* Today line and dependency arrows, over the timeline only. */}
          <svg className="pointer-events-none absolute" style={{ top: headerH, insetInlineStart: listWidth, width, height: rows.reduce((h, r) => h + (r.kind === 'group' ? rowHeight - 8 : rowHeight), 0) }} aria-hidden>
            <defs>
              <marker id="gantt-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M0 0 L8 4 L0 8 z" fill="var(--muted)" />
              </marker>
            </defs>
            {todayX >= 0 && todayX <= width && <line x1={todayX} x2={todayX} y1={0} y2="100%" stroke="var(--danger)" strokeWidth={1.5} strokeDasharray="3 3" />}
            {rows.map((r) => {
              if (r.kind !== 'task' || !r.task.dependsOn?.length) return null
              const yAt = (idx: number) => rows.slice(0, idx).reduce((h, rr) => h + (rr.kind === 'group' ? rowHeight - 8 : rowHeight), 0) + rowHeight / 2
              const to = shifted(r.task)
              const toX = xOf(to.s) + 2
              const toY = yAt(rowOf.get(r.task.id)!)
              return (
                <Fragment key={r.task.id}>
                  {r.task.dependsOn.map((dep) => {
                    const idx = rowOf.get(dep)
                    if (idx === undefined) return null
                    const src = rows[idx]
                    if (src.kind !== 'task') return null
                    const fr = shifted(src.task)
                    const fx = xOf(fr.e) + px - 2
                    const fy = yAt(idx)
                    const midX = Math.max(fx + 8, toX - 10)
                    const d = midX < toX - 4 ? `M${fx} ${fy} H${midX} V${toY} H${toX}` : `M${fx} ${fy} H${fx + 8} V${(fy + toY) / 2} H${toX - 12} V${toY} H${toX}`
                    // In RTL the timeline is mirrored with insetInlineStart; flip the paths too.
                    return <path key={dep} d={d} fill="none" stroke="var(--muted)" strokeWidth={1.25} markerEnd="url(#gantt-arrow)" transform={rtl ? `scale(-1 1) translate(${-width} 0)` : undefined} />
                  })}
                </Fragment>
              )
            })}
          </svg>
        </div>
      </div>
      <span className="sr-only" aria-live="polite">
        {announce}
      </span>
    </div>
  )
}
