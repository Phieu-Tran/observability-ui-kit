'use client'

import type { ReactNode } from 'react'
import { ArrowDown } from '@gravity-ui/icons'
import { ChartFrame, defaultFormat, seriesColor } from '../_chart/core'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface FunnelStage {
  id: string
  label: string
  value: number
  /** Extra text under the label ("Viewed the pricing page"). */
  description?: ReactNode
}

export interface FunnelChartProps extends DomProps {
  stages: FunnelStage[]
  title?: ReactNode
  description?: ReactNode
  formatValue?: (v: number) => string
  /** Palette slot of the bars. */
  slot?: number
  /** centered: classic funnel shape · start: bars aligned to the start (easier to compare). */
  align?: 'centered' | 'start'
  actions?: ReactNode
}

/** Steps people drop out of (sign-up, checkout, onboarding): each stage's count, share of the first and conversion from the previous, with the biggest drop marked. */
export function FunnelChart({ stages, title, description, formatValue = defaultFormat, slot = 0, align = 'centered', actions, ...rest }: FunnelChartProps) {
  const { t, number } = useKitI18n()
  const first = stages[0]?.value || 1
  const pct = (v: number) => `${number(v * 100, { maximumFractionDigits: 1 })}%`
  const rates = stages.map((s, i) => (i === 0 ? 1 : s.value / (stages[i - 1].value || 1)))
  // The step that loses the most people (lowest conversion) is the one to look at first.
  const worst = rates.length > 1 ? rates.slice(1).reduce((w, r, i) => (r < rates[w] ? i + 1 : w), 1) : -1
  const color = seriesColor(slot)
  const table = {
    columns: [t('chart.stage'), t('chart.value'), t('chart.ofFirst'), t('chart.fromPrevious')],
    rows: stages.map((s, i) => [s.label, formatValue(s.value), pct(s.value / first), i ? pct(rates[i]) : '—']),
  }
  return (
    <ChartFrame {...rest} title={title} description={description} table={table} actions={actions}>
      <ol className="flex flex-col" aria-label={typeof title === 'string' ? title : t('chart.funnel')}>
        {stages.map((s, i) => {
          const w = Math.max(2, (s.value / first) * 100)
          return (
            <li key={s.id} className="flex flex-col">
              {i > 0 && (
                <div className={`flex items-center gap-1.5 py-1 text-xs ${align === 'centered' ? 'justify-center' : 'ps-40'} ${i === worst ? 'font-medium text-danger' : 'text-muted'}`}>
                  <ArrowDown className="size-3" aria-hidden />
                  <span>{t('chart.converted', { rate: pct(rates[i]), lost: formatValue(stages[i - 1].value - s.value) })}</span>
                  {i === worst && <span className="sr-only">{t('chart.biggestDrop')}</span>}
                </div>
              )}
              <div className="grid grid-cols-[9rem_1fr_auto] items-center gap-3 max-sm:grid-cols-[1fr_auto]">
                <div className="flex min-w-0 flex-col max-sm:col-span-2">
                  <span className="truncate text-sm font-medium">{s.label}</span>
                  {s.description && <span className="truncate text-xs text-muted">{s.description}</span>}
                </div>
                <div className={`flex h-9 ${align === 'centered' ? 'justify-center' : 'justify-start'}`}>
                  <div className="h-full rounded-lg transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${w}%`, background: color, opacity: 1 - i * (0.5 / Math.max(1, stages.length - 1)) }} aria-hidden />
                </div>
                <div className="flex min-w-20 flex-col items-end">
                  <span className="text-sm font-semibold tabular-nums">{formatValue(s.value)}</span>
                  <span className="text-xs text-muted tabular-nums">{pct(s.value / first)}</span>
                </div>
              </div>
            </li>
          )
        })}
      </ol>
      {stages.length > 1 && (
        <p className="text-xs text-muted">
          {t('chart.funnelTotal', { rate: pct(stages[stages.length - 1].value / first), from: stages[0].label, to: stages[stages.length - 1].label })}
        </p>
      )}
    </ChartFrame>
  )
}
