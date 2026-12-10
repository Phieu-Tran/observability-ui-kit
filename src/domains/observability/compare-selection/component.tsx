'use client'

import { Button } from '@heroui/react'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

export interface CompareValue {
  value: string
  /** Events with this value inside the selection, and in the baseline (everything else). */
  selected: number
  baseline: number
}

export interface CompareDimension {
  /** Attribute name, e.g. "service", "region", "http.route". */
  key: string
  values: CompareValue[]
}

export interface CompareSelectionProps extends DomProps {
  dimensions: CompareDimension[]
  /** Click a value to filter by it (BubbleUp: "add WHERE"). */
  onFilter?: (key: string, value: string) => void
  /** Show the dimensions that differ most first (default) and at most this many values each. */
  maxValues?: number
  selectionLabel?: string
  baselineLabel?: string
  className?: string
}

// The selection is what you are looking at (accent); the baseline is context (grey). No status colours here.
const SEL = 'var(--accent)'
const BASE = 'color-mix(in srgb, var(--muted) 55%, transparent)'

const share = (vals: CompareValue[], k: 'selected' | 'baseline') => {
  const t = vals.reduce((a, v) => a + v[k], 0) || 1
  return (v: CompareValue) => v[k] / t
}
/** How different the selection is from the baseline for one attribute: half the L1 distance of the two distributions (0–1). */
export const difference = (d: CompareDimension) => {
  const s = share(d.values, 'selected')
  const b = share(d.values, 'baseline')
  return d.values.reduce((a, v) => a + Math.abs(s(v) - b(v)), 0) / 2
}

/**
 * Compares the events you selected (a box on a heatmap) with everything else, attribute by attribute, and puts the
 * attributes that differ most first (Honeycomb BubbleUp). Fixed colours for the two groups; numbers are written out.
 */
export function CompareSelection({ dimensions, onFilter, maxValues = 5, selectionLabel: selectionLabelIn, baselineLabel: baselineLabelIn, className, ...rest }: CompareSelectionProps) {
  const { t } = useKitI18n()
  const selectionLabel = selectionLabelIn ?? t('compare.selection')
  const baselineLabel = baselineLabelIn ?? t('compare.baseline')
  const ranked = [...dimensions].map((d) => ({ d, diff: difference(d) })).sort((a, b) => b.diff - a.diff)
  const pct = (n: number) => `${Math.round(n * 100)}%`
  return (
    <div {...rest} className={['flex w-full flex-col gap-4', className].filter(Boolean).join(' ')}>
      <div className="flex flex-wrap gap-4 text-xs" aria-hidden>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm" style={{ background: SEL }} />
          {selectionLabel}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm" style={{ background: BASE }} />
          {baselineLabel}
        </span>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label={t('compare.attributes')}>
        {ranked.map(({ d, diff }) => {
          const s = share(d.values, 'selected')
          const b = share(d.values, 'baseline')
          const values = [...d.values].sort((x, y) => s(y) - b(y) - (s(x) - b(x))).slice(0, maxValues)
          return (
            <li key={d.key} className="flex flex-col gap-2 rounded-2xl bg-surface-secondary p-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-mono text-[13px] font-medium">{d.key}</h3>
                <span className={`text-xs tabular-nums ${diff >= 0.3 ? 'font-medium text-foreground' : 'text-muted'}`}>{pct(diff)} different</span>
              </div>
              <ul className="flex flex-col gap-1.5" aria-label={`${d.key} values`}>
                {values.map((v) => {
                  const text = `${d.key} = ${v.value}: ${pct(s(v))} of ${selectionLabel.toLowerCase()}, ${pct(b(v))} of ${baselineLabel.toLowerCase()}`
                  const body = (
                    <span className="flex w-full flex-col gap-1">
                      <span className="flex justify-between gap-2 text-xs">
                        <span className="truncate font-mono">{v.value}</span>
                        <span className="shrink-0 tabular-nums text-muted">
                          {pct(s(v))} / {pct(b(v))}
                        </span>
                      </span>
                      <span className="flex flex-col gap-0.5" aria-hidden>
                        <span className="h-1.5 rounded-full" style={{ width: `max(2px, ${s(v) * 100}%)`, background: SEL }} />
                        <span className="h-1.5 rounded-full" style={{ width: `max(2px, ${b(v) * 100}%)`, background: BASE }} />
                      </span>
                    </span>
                  )
                  return (
                    <li key={v.value}>
                      {onFilter ? (
                        <Button variant="ghost" size="sm" aria-label={`${text}. Filter by it`} className="h-auto w-full justify-start px-1.5 py-1 font-normal" onPress={() => onFilter(d.key, v.value)}>
                          {body}
                        </Button>
                      ) : (
                        <span className="flex px-1.5 py-1">
                          <span className="sr-only">{text}</span>
                          <span className="contents" aria-hidden>
                            {body}
                          </span>
                        </span>
                      )}
                    </li>
                  )
                })}
              </ul>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
