'use client'

import { useId, type ReactNode } from 'react'
import { Label, Meter } from '@heroui/react'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface MeterMark {
  value: number
  /** Shown under the tick and read out: "Warning", "Quota", "Target". */
  label?: string
  /** Tick colour. It describes the mark, never the meter: the fill keeps the `color` you pass. */
  tone?: 'default' | 'warning' | 'danger' | 'success'
}

export interface MarkedMeterProps extends DomProps {
  value: number
  minValue?: number
  maxValue?: number
  /** Visible label; without it pass `aria-label`. */
  label?: ReactNode
  /** Ticks across the track: limits, targets, a quota, last month's value. */
  marks: MeterMark[]
  /** Print each mark's label (and value) under its tick. Off: the ticks stay, their text is still read out. */
  showMarkLabels?: boolean
  /**
   * Fill colour, decided by you. The meter does not change it when the value passes a mark: pass `warning` / `danger`
   * yourself when your rules say so.
   */
  color?: 'default' | 'accent' | 'success' | 'warning' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  /** Number format for the value and the marks; default: percent of the range, like HeroUI Meter. */
  formatOptions?: Intl.NumberFormatOptions
  /** Text instead of the formatted value: "6.2 of 8 GB". */
  valueLabel?: ReactNode
  className?: string
}

const TICK: Record<NonNullable<MeterMark['tone']>, string> = { default: 'bg-foreground', warning: 'bg-warning', danger: 'bg-danger', success: 'bg-success' }
const TRACK_H = { sm: 'h-1', md: 'h-2', lg: 'h-3' } as const
const LABEL_TOP = { sm: 'top-2.5', md: 'top-3.5', lg: 'top-4.5' } as const

/** Where a value sits on the track, 0–100, clamped. */
export function markPercent(v: number, min = 0, max = 100) {
  if (max === min) return 0
  return Math.min(100, Math.max(0, ((v - min) / (max - min)) * 100))
}

/**
 * A HeroUI Meter with ticks across the track (Grafana bar gauge thresholds, quota bars): limits, targets or a quota
 * stay visible next to the fill, with their labels under it. The colour of the fill is yours; the marks never change it.
 */
export function MarkedMeter({ value, minValue = 0, maxValue = 100, label, marks, showMarkLabels = true, color = 'accent', size = 'md', formatOptions, valueLabel, className, ...rest }: MarkedMeterProps) {
  const { number, t } = useKitI18n()
  const descId = useId()
  const fmt = (v: number) => (formatOptions ? number(v, formatOptions) : number((v - minValue) / (maxValue - minValue || 1), { style: 'percent', maximumFractionDigits: 0 }))
  const sorted = [...marks].sort((a, b) => a.value - b.value)
  // Labels of close marks would overlap: put each on the first of two lines where it has room.
  const lastOnRow = [-Infinity, -Infinity]
  const rows = sorted.map((m) => {
    if (!showMarkLabels || !m.label) return 0
    const pct = markPercent(m.value, minValue, maxValue)
    const row = pct - lastOnRow[0] >= 22 ? 0 : 1
    lastOnRow[row] = pct
    return row
  })
  const twoRows = rows.includes(1)
  const spoken = sorted.map((m) => (m.label ? t('meter.markAt', { label: m.label, value: fmt(m.value) }) : fmt(m.value))).join(', ')
  return (
    <Meter
      {...rest}
      value={value}
      minValue={minValue}
      maxValue={maxValue}
      color={color}
      size={size}
      formatOptions={formatOptions}
      valueLabel={valueLabel}
      aria-describedby={[rest['aria-describedby'], marks.length ? descId : undefined].filter(Boolean).join(' ') || undefined}
      className={className}
    >
      {label && <Label>{label}</Label>}
      <Meter.Output />
      {/* The track clips its children, so the ticks sit in a wrapper that takes the track's grid area. */}
      <div className={`relative [grid-area:track] ${showMarkLabels && sorted.some((m) => m.label) ? (twoRows ? 'pb-10' : 'pb-6') : ''}`}>
        <Meter.Track>
          <Meter.Fill />
        </Meter.Track>
        {sorted.map((m, i) => {
          const pct = markPercent(m.value, minValue, maxValue)
          // Keep text inside the meter at the ends.
          const shift = pct < 8 ? '0%' : pct > 92 ? '-100%' : '-50%'
          return (
            <span key={`${m.value}-${i}`} aria-hidden>
              <span
                className={`absolute -top-1 w-0.5 -translate-x-1/2 rounded-full ring-2 ring-surface ${TICK[m.tone ?? 'default']} ${TRACK_H[size]} box-content pb-2`}
                style={{ left: `${pct}%` }}
                data-mark={m.value}
              />
              {showMarkLabels && m.label && (
                <span className={`absolute ${LABEL_TOP[size]} ${rows[i] ? 'mt-4' : ''} text-[11px] whitespace-nowrap text-muted tabular-nums`} style={{ left: `${pct}%`, transform: `translateX(${shift})` }}>
                  {m.label} {fmt(m.value)}
                </span>
              )}
            </span>
          )
        })}
      </div>
      {marks.length > 0 && (
        <span id={descId} className="sr-only">
          {t('meter.marks', { marks: spoken })}
        </span>
      )}
    </Meter>
  )
}
