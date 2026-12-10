'use client'

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Tooltip } from '@heroui/react'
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
  className?: string
}

const SIZE = { sm: 22, md: 34, lg: 48 } as const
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

/**
 * Many hosts at a glance as a honeycomb of hexagons (Zabbix Honeycomb, Checkmk site overview): one cell per item,
 * worst first, a glyph on every non-OK cell so status never rests on colour alone. Arrow keys move between cells.
 */
export function Honeycomb({ items, 'aria-label': ariaLabel, onSelect, selectedId, size = 'md', sort = 'status', okTone = 'accent', tint = 'solid', showLegend = true, className, ...rest }: HoneycombProps) {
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

  const list = useMemo(() => (sort === 'status' ? [...items].sort((a, b) => HEALTH_ORDER.indexOf(a.status) - HEALTH_ORDER.indexOf(b.status)) : items), [items, sort])
  const w = SIZE[size]
  const h = Math.round(w * 1.1547)
  // Odd rows shift by half a cell, so a row holds one cell fewer than fits after the shift.
  // Before the first measure (and in tests without layout) assume a 12-column grid.
  const cols = width ? Math.max(1, Math.floor((width - w / 2) / (w + GAP))) : 12
  const rows = Math.ceil(list.length / cols)
  const height = rows ? (rows - 1) * (h * 0.75 + GAP) + h : 0
  const counts = HEALTH_ORDER.map((s) => [s, list.filter((i) => i.status === s).length] as const).filter(([, n]) => n > 0)
  const refs = useRef<(HTMLButtonElement | null)[]>([])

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
    <div {...rest} className={['flex w-full flex-col gap-3', className].filter(Boolean).join(' ')}>
      <div ref={box} role="group" aria-label={ariaLabel} className="relative w-full" style={{ height }}>
        {list.map((it, i) => {
            const r = Math.floor(i / cols)
            const c = i % cols
            const name = `${it.label}: ${t(`health.${it.status}`)}${it.detail ? `, ${it.detail}` : ''}`
            const btn = (
              <button
                ref={(el) => {
                  refs.current[i] = el
                }}
                type="button"
                aria-label={name}
                aria-current={selectedId === it.id ? 'true' : undefined}
                tabIndex={i === Math.min(focus, list.length - 1) ? 0 : -1}
                onFocus={() => setFocus(i)}
                onClick={() => onSelect?.(it.id)}
                onKeyDown={(e) => move(e, i)}
                className={cell({ status: it.status, okTone, tint, selected: selectedId === it.id })}
                style={{ width: w, height: h, insetInlineStart: c * (w + GAP) + (r % 2 ? (w + GAP) / 2 : 0), top: r * (h * 0.75 + GAP) }}
              >
                {size !== 'sm' && <span aria-hidden>{GLYPH[it.status]}</span>}
              </button>
            )
            return (
              <Tooltip key={it.id} delay={150}>
                {btn}
                <Tooltip.Content>
                  <p className="font-medium">{it.label}</p>
                  <p className="text-xs">
                    {t(`health.${it.status}`)}
                    {it.detail ? ` · ${it.detail}` : ''}
                  </p>
                </Tooltip.Content>
              </Tooltip>
            )
          })}
      </div>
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
