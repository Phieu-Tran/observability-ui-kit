'use client'

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { tv } from 'tailwind-variants'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

/** Health of one monitored thing (host, pod, device, database). Shared with HostNavigator. */
export type HealthStatus = 'critical' | 'warning' | 'ok' | 'maintenance' | 'unknown'

/** Worst first. */
export const HEALTH_ORDER: HealthStatus[] = ['critical', 'warning', 'unknown', 'maintenance', 'ok']
export const HEALTH_LABEL: Record<HealthStatus, string> = { critical: 'Critical', warning: 'Warning', ok: 'OK', maintenance: 'Maintenance', unknown: 'No data' }
/** The worst status of a set, for rolling children up into their group. */
export const worstHealth = (list: HealthStatus[]): HealthStatus => HEALTH_ORDER.find((s) => list.includes(s)) ?? 'ok'

export interface HoneycombItem {
  id: string
  label: string
  status: HealthStatus
  /** One line for the tooltip and the accessible name: "CPU 92% · disk 71%". */
  detail?: string
  /** The cluster, site or rack it belongs to: items with a group are drawn as one block per group. */
  group?: string
}

export interface HoneycombProps extends DomProps {
  items: HoneycombItem[]
  'aria-label': string
  onSelect?: (id: string) => void
  /** Marks the cell whose details are open. */
  selectedId?: string
  size?: 'sm' | 'md' | 'lg'
  /** Worst first (default), so problems sit at the top-left where the eye starts. */
  sort?: 'status' | 'none'
  /** accent: OK cells in the HeroUI accent (default) · neutral: grey, only problems carry colour · success: green. */
  okTone?: 'neutral' | 'success' | 'accent'
  /** solid: problem cells filled with the status colour (default) · soft: a tint with a coloured glyph. */
  tint?: 'solid' | 'soft'
  /** Counts per status under the grid. */
  showLegend?: boolean
  /** Items that carry a `group` are drawn one block per group, worst group first, each with a heading (default true). */
  grouped?: boolean
  /**
   * Above this many items, grouped items roll up: one larger cell per group with its worst status and "problems /
   * hosts", so thousands of hosts stay readable and fast. Pick a group with `onSelectGroup`. Default 300; 0 never.
   */
  rollupAbove?: number
  /** A group heading or a rolled-up group was picked, usually to filter the page to that group. */
  onSelectGroup?: (group: string) => void
  /** An icon before each group's name (a ServiceLogo when grouping by Prometheus job). */
  groupIcon?: (group: string) => ReactNode
  className?: string
}

const SIZE = { sm: 22, md: 34, lg: 48 } as const
/** About how many cells fill two rows of a 15rem column; groups larger than this span the full width. */
const WIDE = { sm: 20, md: 12, lg: 8 } as const
const GAP = 3

const cell = tv({
  base: 'absolute flex items-center justify-center text-[10px] font-bold outline-none transition-[filter,transform] [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)] hover:brightness-110 focus-visible:scale-110 motion-reduce:transition-none',
  variants: {
    status: {
      critical: '',
      warning: '',
      ok: '',
      maintenance: '',
      // Stripes say "we do not know", which is different from "fine".
      unknown: 'bg-default bg-[repeating-linear-gradient(135deg,color-mix(in_oklab,var(--muted)_45%,transparent)_0_2px,transparent_2px_6px)] text-muted',
    },
    okTone: { neutral: '', success: '', accent: '' },
    tint: { solid: '', soft: '' },
    selected: { true: 'scale-110 brightness-90 dark:brightness-125' },
  },
  compoundVariants: [
    { status: 'critical', tint: 'solid', class: 'bg-danger text-danger-foreground' },
    { status: 'critical', tint: 'soft', class: 'bg-danger/50 text-foreground' },
    { status: 'warning', tint: 'solid', class: 'bg-warning text-warning-foreground' },
    { status: 'warning', tint: 'soft', class: 'bg-warning/50 text-foreground' },
    { status: 'ok', okTone: 'neutral', class: 'bg-default text-muted' },
    { status: 'ok', okTone: 'success', class: 'bg-success-soft text-success-soft-foreground' },
    { status: 'ok', okTone: 'accent', class: 'bg-accent-soft text-accent-soft-foreground' },
    // Maintenance borrows the accent unless OK already uses it; then it is grey with its glyph.
    { status: 'maintenance', okTone: ['neutral', 'success'], class: 'bg-accent-soft text-accent-soft-foreground' },
    { status: 'maintenance', okTone: 'accent', class: 'bg-surface-tertiary text-foreground' },
  ],
})

const GLYPH: Partial<Record<HealthStatus, ReactNode>> = { critical: '!', warning: '!', maintenance: '–', unknown: '?' }

type GridProps = Pick<HoneycombProps, 'onSelect' | 'selectedId' | 'okTone' | 'tint'> & { items: HoneycombItem[]; label: string; size: 'sm' | 'md' | 'lg' }

/** One hexagon grid with roving focus: the flat honeycomb, or one group of a grouped one. */
function HexGrid({ items: list, label, onSelect, selectedId, size, okTone = 'accent', tint = 'solid' }: GridProps) {
  const box = useRef<HTMLDivElement>(null)
  const { t } = useKitI18n()
  const [width, setWidth] = useState(0)
  const [focus, setFocus] = useState(0)

  useEffect(() => {
    const el = box.current
    if (!el) return
    setWidth(el.clientWidth)
    const ro = new ResizeObserver(() => setWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const w = SIZE[size]
  const h = Math.round(w * 1.1547)
  // Odd rows shift by half a cell, so a row holds one cell fewer than fits after the shift.
  // Before the first measure (and in tests without layout) assume a 12-column grid.
  const cols = width ? Math.max(1, Math.floor((width - w / 2) / (w + GAP))) : 12
  const rows = Math.ceil(list.length / cols)
  const height = rows ? (rows - 1) * (h * 0.75 + GAP) + h : 0
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  // One hover label for the whole grid (not a tooltip per cell), so thousands of cells stay cheap.
  const [tip, setTip] = useState<number | null>(null)
  const posOf = (i: number) => {
    const r = Math.floor(i / cols)
    return { x: (i % cols) * (w + GAP) + (r % 2 ? (w + GAP) / 2 : 0), y: r * (h * 0.75 + GAP) }
  }

  const move = (e: KeyboardEvent, i: number) => {
    const next =
      e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'ArrowDown' ? i + cols : e.key === 'ArrowUp' ? i - cols : e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : null
    if (next === null) return
    e.preventDefault()
    const n = Math.min(Math.max(next, 0), list.length - 1)
    setFocus(n)
    refs.current[n]?.focus()
  }

  return (
    <div ref={box} role="group" aria-label={label} className="relative w-full" style={{ height }}>
      {list.map((it, i) => {
        const { x, y } = posOf(i)
        const name = `${it.label}: ${t(`health.${it.status}`)}${it.detail ? `, ${it.detail}` : ''}`
        return (
          <button
            key={it.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            aria-label={name}
            aria-current={selectedId === it.id ? 'true' : undefined}
            tabIndex={i === Math.min(focus, list.length - 1) ? 0 : -1}
            onFocus={() => {
              setFocus(i)
              setTip(i)
            }}
            onBlur={() => setTip((v) => (v === i ? null : v))}
            onMouseEnter={() => setTip(i)}
            onMouseLeave={() => setTip((v) => (v === i ? null : v))}
            onClick={() => onSelect?.(it.id)}
            onKeyDown={(e) => move(e, i)}
            className={cell({ status: it.status, okTone, tint, selected: selectedId === it.id })}
            style={{ width: w, height: h, insetInlineStart: x, top: y }}
          >
            {size !== 'sm' && <span aria-hidden>{GLYPH[it.status]}</span>}
          </button>
        )
      })}
      {tip !== null && list[tip] && (
        // The cell's own name already says all of this to screen readers.
        <div
          aria-hidden
          className="pointer-events-none absolute z-10 w-max max-w-80 -translate-x-1/2 -translate-y-full rounded-lg bg-overlay px-2.5 py-1.5 text-start text-sm text-overlay-foreground shadow-overlay rtl:translate-x-1/2"
          style={{ insetInlineStart: Math.min(Math.max(posOf(tip).x + w / 2, 96), Math.max(96, width - 96)), top: posOf(tip).y - 6 }}
        >
          <p className="truncate font-medium">{list[tip].label}</p>
          <p className="text-xs text-muted">
            {t(`health.${list[tip].status}`)}
            {list[tip].detail ? ` · ${list[tip].detail}` : ''}
          </p>
        </div>
      )}
    </div>
  )
}

const isProblem = (s: HealthStatus) => s === 'critical' || s === 'warning' || s === 'unknown'
const rank = (s: HealthStatus) => HEALTH_ORDER.indexOf(s)

/**
 * Many hosts at a glance as a honeycomb of hexagons (Zabbix Honeycomb, Checkmk site overview): one cell per item,
 * worst first, a glyph on every non-OK cell so status never rests on colour alone. Arrow keys move between cells.
 * Items with a `group` (cluster, site) get one block per group; past `rollupAbove` items each group becomes one cell.
 */
export function Honeycomb({ items, 'aria-label': ariaLabel, onSelect, selectedId, size = 'md', sort = 'status', okTone = 'accent', tint = 'solid', showLegend = true, grouped = true, rollupAbove = 300, onSelectGroup, groupIcon, className, ...rest }: HoneycombProps) {
  const { t, number } = useKitI18n()
  const list = useMemo(() => (sort === 'status' ? [...items].sort((a, b) => rank(a.status) - rank(b.status)) : items), [items, sort])
  const counts = HEALTH_ORDER.map((s) => [s, list.filter((i) => i.status === s).length] as const).filter(([, n]) => n > 0)

  // Groups in order of their worst status, then by how many items have problems (stable for ties).
  const groups = useMemo(() => {
    if (!grouped || !list.some((i) => i.group)) return null
    const by = new Map<string, HoneycombItem[]>()
    list.forEach((i) => {
      const g = i.group ?? ''
      by.set(g, [...(by.get(g) ?? []), i])
    })
    const out = [...by].map(([label, its]) => ({ label, items: its, status: worstHealth(its.map((i) => i.status)), problems: its.filter((i) => isProblem(i.status)).length }))
    return sort === 'status' ? out.sort((a, b) => rank(a.status) - rank(b.status) || b.problems - a.problems) : out
  }, [list, grouped, sort])
  const rolledUp = Boolean(groups) && rollupAbove > 0 && list.length > rollupAbove
  const grid = { onSelect, selectedId, okTone, tint, size }

  const groupName = (g: NonNullable<typeof groups>[number]) => `${g.label}: ${t(`health.${g.status}`)}, ${t('hosts.problems', { problems: g.problems, total: g.items.length })}`

  return (
    <div {...rest} className={['flex w-full flex-col gap-3', className].filter(Boolean).join(' ')}>
      {!groups ? (
        <HexGrid {...grid} items={list} label={ariaLabel} />
      ) : rolledUp ? (
        <div role="group" aria-label={ariaLabel} className="flex flex-col gap-2">
          <p className="text-xs text-muted">{t('honeycomb.rollup', { total: number(new Set(list.map((i) => i.label)).size), groups: number(groups.length) })}</p>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2">
            {groups.map((g) => {
              const body = (
                <>
                  <span className={cell({ status: g.status, okTone, tint, className: 'relative size-11 shrink-0 text-sm' })} aria-hidden>
                    {GLYPH[g.status]}
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="flex min-w-0 items-center gap-1.5 text-sm font-medium">
                      {groupIcon && <span className="flex shrink-0 text-muted [&>*]:size-4" aria-hidden>{groupIcon(g.label)}</span>}
                      <span className="truncate">{g.label}</span>
                    </span>
                    <span className={`text-xs tabular-nums ${g.problems ? 'text-foreground' : 'text-muted'}`}>{g.problems ? `${g.problems}/${g.items.length}` : g.items.length}</span>
                  </span>
                </>
              )
              const holdsSelected = Boolean(selectedId) && g.items.some((i) => i.id === selectedId)
              const box = 'flex w-full items-center gap-3 rounded-xl bg-surface-secondary p-2 text-start'
              return (
                <li key={g.label}>
                  {onSelectGroup ? (
                    <button type="button" aria-label={groupName(g)} aria-current={holdsSelected ? 'true' : undefined} onClick={() => onSelectGroup(g.label)} className={`${box} outline-none hover:bg-default focus-visible:ring-2 focus-visible:ring-focus`}>
                      {body}
                    </button>
                  ) : (
                    <div role="img" aria-label={groupName(g)} className={box}>
                      {body}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      ) : (
        // Small groups share a row; a group with more cells than fit in a column gets the whole width.
        <div role="group" aria-label={ariaLabel} className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-x-6 gap-y-4">
          {groups.map((g) => {
            const heading = (
              <>
                <span className={cell({ status: g.status, okTone, tint, className: 'relative size-3 text-[0px]' })} aria-hidden />
                {groupIcon && <span className="flex shrink-0 [&>*]:size-4" aria-hidden>{groupIcon(g.label)}</span>}
                <span className="truncate font-medium">{g.label}</span>
                <span className={`tabular-nums ${g.problems ? 'text-foreground' : 'text-muted'}`} aria-hidden>
                  {g.problems ? `${g.problems}/${g.items.length}` : g.items.length}
                </span>
              </>
            )
            return (
              <section key={g.label} aria-label={g.label} className={`flex min-w-0 flex-col gap-2 ${g.items.length > WIDE[size] ? 'col-span-full' : ''}`}>
                {onSelectGroup ? (
                  <button type="button" aria-label={t('honeycomb.showGroup', { group: groupName(g) })} onClick={() => onSelectGroup(g.label)} className="flex items-center gap-2 self-start rounded-lg px-1 text-sm outline-none hover:bg-default focus-visible:ring-2 focus-visible:ring-focus">
                    {heading}
                  </button>
                ) : (
                  <h4 className="flex items-center gap-2 text-sm" aria-label={groupName(g)}>
                    {heading}
                  </h4>
                )}
                <HexGrid {...grid} items={g.items} label={`${ariaLabel}: ${g.label}`} />
              </section>
            )
          })}
        </div>
      )}
      {showLegend && counts.length > 0 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs" aria-label={t('health.countBy')}>
          {counts.map(([s, n]) => (
            <li key={s} className="flex items-center gap-1.5">
              <span className={cell({ status: s, okTone, tint, className: 'relative size-3 text-[0px]' })} aria-hidden />
              <span>{t(`health.${s}`)}</span>
              <span className="font-medium tabular-nums">{n}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
