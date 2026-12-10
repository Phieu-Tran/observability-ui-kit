'use client'

import { tv } from 'tailwind-variants'
import { seriesColor } from '../_chart/core'
import { ChartLegend } from '../chart-legend/component'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export type CategoryTone = 'success' | 'warning' | 'danger' | 'accent' | 'neutral'

export interface CategorySegment {
  id: string
  label: string
  value: number
  /** A semantic tone for status parts (Running, Pending, Failed)… */
  tone?: CategoryTone
  /** …or a fixed chart palette slot (0–7) for categories (teams, regions). Defaults to the segment's index. */
  slot?: number
}

export interface CategoryBarProps extends DomProps {
  segments: CategorySegment[]
  /** Names the whole bar; the accessible text adds each part and its share. */
  'aria-label': string
  /** What the legend shows after each label. */
  show?: 'percent' | 'value' | 'both' | 'none'
  formatValue?: (v: number) => string
  /** Legend layout, or false to hide it. Parts with 0 stay in the legend but take no room in the bar. */
  legend?: 'horizontal' | 'vertical' | false
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const TONE: Record<CategoryTone, string> = {
  success: 'var(--success)',
  warning: 'var(--warning)',
  danger: 'var(--danger)',
  accent: 'var(--accent)',
  // Dash0's rule: "fine" carries no colour.
  neutral: 'var(--muted)',
}

const bar = tv({
  base: 'flex w-full gap-0.5 overflow-hidden rounded-full bg-default',
  variants: { size: { sm: 'h-1.5', md: 'h-2.5', lg: 'h-4' } },
  defaultVariants: { size: 'md' },
})

/** Colour of a segment: its tone, else its palette slot. */
export const segmentColor = (s: CategorySegment, i: number) => (s.tone ? TONE[s.tone] : seriesColor(s.slot ?? i))

/**
 * Parts of one total as a single stacked bar with a legend (Tremor CategoryBar, Tabler progress stacked):
 * pod phases, traffic by team, disk by type. Reads as one sentence for screen readers.
 */
export function CategoryBar({ segments, 'aria-label': ariaLabel, show = 'percent', formatValue: formatProp, legend = 'horizontal', size, className, ...rest }: CategoryBarProps) {
  const { number } = useKitI18n()
  const formatValue = formatProp ?? ((v: number) => number(v))
  const total = segments.reduce((a, s) => a + Math.max(0, s.value), 0)
  const pct = (v: number) => (total ? Math.round((v / total) * 100) : 0)
  const after = (s: CategorySegment) =>
    show === 'none' ? undefined : show === 'value' ? formatValue(s.value) : show === 'percent' ? `${pct(s.value)}%` : `${formatValue(s.value)} · ${pct(s.value)}%`
  const sentence = `${ariaLabel}: ${segments.map((s) => `${s.label} ${formatValue(s.value)} (${pct(s.value)}%)`).join(', ')}`
  return (
    <div {...rest} className={['flex w-full flex-col gap-3', className].filter(Boolean).join(' ')}>
      <div role="img" aria-label={sentence} className={bar({ size })}>
        {segments.map((s, i) =>
          s.value > 0 ? <span key={s.id} className="h-full first:rounded-s-full last:rounded-e-full" style={{ width: `${(s.value / total) * 100}%`, background: segmentColor(s, i) }} /> : null,
        )}
      </div>
      {legend && (
        <ChartLegend
          orientation={legend}
          shape="square"
          items={segments.map((s, i) => ({ id: s.id, name: s.label, color: segmentColor(s, i), value: after(s) }))}
        />
      )}
    </div>
  )
}
