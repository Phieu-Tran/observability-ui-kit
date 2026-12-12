'use client'

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { ChartFrame, defaultFormat, seriesColor } from '../_chart/core'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface HeatmapDay {
  /** "2026-03-14" or a Date. */
  date: string | Date
  value: number
}

export interface CalendarHeatmapProps extends DomProps {
  data: HeatmapDay[]
  /** First and last day shown; default the 52 weeks up to the last day in `data` (or today). */
  from?: Date
  to?: Date
  title?: ReactNode
  description?: ReactNode
  /** What a value counts ("deploys", "contributions"), used in cell names and the summary. */
  unit?: string
  formatValue?: (v: number) => string
  /** Palette slot of the colour scale (default 2, a green in the default theme). */
  slot?: number
  /** Value of the darkest step; default the largest value. */
  max?: number
  /** Called when a day is pressed (or Enter / Space on it). */
  onSelect?: (date: Date, value: number) => void
  /** Cell size in px. */
  cellSize?: number
  actions?: ReactNode
}

const DAY = 86400000
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const parse = (d: string | Date) => (typeof d === 'string' ? new Date(`${d.slice(0, 10)}T00:00:00`) : new Date(d.getFullYear(), d.getMonth(), d.getDate()))
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)

/** Level 0–4 of a value against the top of the scale (0 means none). */
export const heatLevel = (v: number, max: number) => (v <= 0 || max <= 0 ? 0 : Math.min(4, Math.ceil((v / max) * 4)))

/** A year of days as a grid of weeks, shaded by value (GitHub contributions, deploys per day, incidents), with month labels, a legend and keyboard navigation. */
export function CalendarHeatmap({ data, from, to, title, description, unit, formatValue = defaultFormat, slot = 2, max, onSelect, cellSize = 12, actions, ...rest }: CalendarHeatmapProps) {
  const { t, date, weekStart, number } = useKitI18n()
  const byDay = useMemo(() => {
    const m = new Map<string, number>()
    for (const d of data) m.set(iso(parse(d.date)), (m.get(iso(parse(d.date))) ?? 0) + d.value)
    return m
  }, [data])
  const last = to ? parse(to) : data.length ? new Date(Math.max(...data.map((d) => parse(d.date).getTime()))) : parse(new Date())
  const first = from ? parse(from) : addDays(last, -364)
  // The grid starts on the week's first day, so every column is a full week.
  const dow = (d: Date) => (weekStart === 'sun' ? d.getDay() : (d.getDay() + 6) % 7)
  const start = addDays(first, -dow(first))
  const weeks = Math.ceil((Math.round((last.getTime() - start.getTime()) / DAY) + 1) / 7)
  const top = max ?? Math.max(0, ...[...byDay.entries()].filter(([k]) => k >= iso(first) && k <= iso(last)).map(([, v]) => v))
  const color = seriesColor(slot)
  const shade = (lvl: number) => (lvl === 0 ? 'var(--default)' : `color-mix(in oklab, ${color} ${[0, 30, 55, 78, 100][lvl]}%, var(--surface))`)
  const inRange = (d: Date) => d >= first && d <= last

  const total = [...byDay.entries()].filter(([k]) => k >= iso(first) && k <= iso(last)).reduce((a, [, v]) => a + v, 0)
  const activeDays = [...byDay.entries()].filter(([k, v]) => k >= iso(first) && k <= iso(last) && v > 0).length
  const cellDate = (w: number, r: number) => addDays(start, w * 7 + r)

  // Roving focus: one cell is in the tab order; the arrows move it.
  const lastIndex = Math.round((last.getTime() - start.getTime()) / DAY)
  const [focus, setFocus] = useState(lastIndex)
  const grid = useRef<HTMLTableElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // Show the most recent weeks first on narrow screens.
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth
  }, [weeks])
  const move = (e: KeyboardEvent) => {
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl'
    const delta: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: rtl ? 7 : -7, ArrowRight: rtl ? -7 : 7 }
    let next = focus
    if (e.key in delta) next = focus + delta[e.key]
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = lastIndex
    else if ((e.key === 'Enter' || e.key === ' ') && onSelect) {
      e.preventDefault()
      const d = addDays(start, focus)
      onSelect(d, byDay.get(iso(d)) ?? 0)
      return
    } else return
    e.preventDefault()
    const firstIndex = Math.round((first.getTime() - start.getTime()) / DAY)
    next = Math.max(firstIndex, Math.min(lastIndex, next))
    setFocus(next)
    requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>(`[data-index="${next}"]`)?.focus())
  }

  const weekdayNames = Array.from({ length: 7 }, (_, r) => date(cellDate(0, r), { weekday: 'short' }))
  const monthAt = (w: number) => {
    // A week is labelled by its last day: a label marks the first week that ends in a new month.
    const end = cellDate(w, 6)
    const prev = w > 0 ? cellDate(w - 1, 6) : null
    return !prev || end.getMonth() !== prev.getMonth() ? date(end, { month: 'short' }) : ''
  }
  const unitWord = unit ?? t('chart.items')
  const months = new Map<string, number>()
  for (const [k, v] of byDay) if (k >= iso(first) && k <= iso(last)) months.set(k.slice(0, 7), (months.get(k.slice(0, 7)) ?? 0) + v)
  const table = {
    columns: [t('chart.month'), t('chart.total')],
    rows: [...months.entries()].sort().map(([m, v]) => [date(new Date(`${m}-01T00:00:00`), { month: 'long', year: 'numeric' }), formatValue(v)]),
  }
  const gap = 3

  return (
    <ChartFrame {...rest} title={title} description={description ?? t('chart.heatmapSummary', { total: formatValue(total), unit: unitWord, days: number(activeDays) })} table={table} actions={actions}>
      <div ref={scroller} className="overflow-x-auto pb-1">
        <table ref={grid} role="grid" aria-label={typeof title === 'string' ? title : t('chart.heatmap')} className="border-separate" style={{ borderSpacing: gap }} onKeyDown={move}>
          <thead>
            <tr>
              <td aria-hidden />
              {Array.from({ length: weeks }, (_, w) => (
                <th key={w} scope="col" className="h-4 p-0 text-start align-bottom text-[10px] font-normal whitespace-nowrap text-muted" style={{ width: cellSize, maxWidth: cellSize, overflow: 'visible' }}>
                  <span className="sr-only">{date(cellDate(w, 0), { day: 'numeric', month: 'short' })}</span>
                  <span aria-hidden>{monthAt(w)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 7 }, (_, r) => (
              <tr key={r}>
                <th scope="row" className="pe-1 text-end text-[10px] font-normal text-muted" style={{ height: cellSize }}>
                  <span aria-hidden className={r % 2 === 1 ? '' : 'invisible'}>
                    {weekdayNames[r]}
                  </span>
                  <span className="sr-only">{weekdayNames[r]}</span>
                </th>
                {Array.from({ length: weeks }, (_, w) => {
                  const d = cellDate(w, r)
                  const index = w * 7 + r
                  if (!inRange(d)) return <td key={w} aria-hidden style={{ width: cellSize, height: cellSize }} />
                  const v = byDay.get(iso(d)) ?? 0
                  return (
                    <td
                      key={w}
                      role="gridcell"
                      data-index={index}
                      tabIndex={index === focus ? 0 : -1}
                      aria-label={t('chart.heatmapCell', { value: formatValue(v), unit: unitWord, date: date(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) })}
                      title={`${formatValue(v)} · ${date(d)}`}
                      onFocus={() => setFocus(index)}
                      onClick={() => onSelect?.(d, v)}
                      className={`rounded-[3px] p-0 outline-none focus-visible:ring-2 focus-visible:ring-focus ${onSelect ? 'cursor-pointer' : ''}`}
                      style={{ width: cellSize, height: cellSize, background: shade(heatLevel(v, top)) }}
                    />
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-end gap-1.5 text-xs text-muted" aria-hidden>
        <span>{t('chart.less')}</span>
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className="inline-block rounded-[3px]" style={{ width: cellSize, height: cellSize, background: shade(l) }} />
        ))}
        <span>{t('chart.more')}</span>
      </div>
    </ChartFrame>
  )
}
