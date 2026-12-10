'use client'

import { useMemo, useState } from 'react'
import { Chip, ListBox, SearchField } from '@heroui/react'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

export interface MetricInfo {
  name: string
  type: 'counter' | 'gauge' | 'histogram' | 'summary'
  unit?: string
  help?: string
  /** Number of series (cardinality). */
  series: number
  /** Label names with how many values each has, highest first. */
  labels?: { name: string; values: number }[]
}

export interface MetricPickerProps extends DomProps {
  metrics: MetricInfo[]
  value?: string | null
  onChange: (name: string) => void
  /** Series above this are flagged as expensive to query. */
  highCardinality?: number
  maxHeight?: number
  'aria-label'?: string
  className?: string
}


/**
 * Pick a metric by name, with what it is before you query it (Prometheus 3 metrics explorer): type, unit, help text,
 * how many series it has and which labels drive that, so an expensive query is visible before it runs.
 */
export function MetricPicker({ metrics, value, onChange, highCardinality = 10_000, maxHeight = 360, 'aria-label': ariaLabelIn, className, ...rest }: MetricPickerProps) {
  const { locale, t } = useKitI18n()
  const ariaLabel = ariaLabelIn ?? t('metrics.label')
  const fmt = useMemo(() => new Intl.NumberFormat(locale, { notation: 'compact' }), [locale])
  const [q, setQ] = useState('')
  const list = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    return metrics.filter((m) => words.every((w) => `${m.name} ${m.help ?? ''}`.toLowerCase().includes(w)))
  }, [metrics, q])
  const max = Math.max(1, ...metrics.map((m) => m.series))
  const selected = metrics.find((m) => m.name === value)

  return (
    <div {...rest} className={['flex w-full flex-col gap-3', className].filter(Boolean).join(' ')}>
      <SearchField aria-label={t('metrics.search')} value={q} onChange={setQ}>
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input placeholder={t('metrics.placeholder')} />
          <SearchField.ClearButton />
        </SearchField.Group>
      </SearchField>
      <div className="overflow-y-auto rounded-2xl bg-surface-secondary p-1" style={{ maxHeight }}>
        <ListBox
          aria-label={ariaLabel}
          selectionMode="single"
          selectedKeys={value ? [value] : []}
          onSelectionChange={(k) => {
            const v = [...(k as Set<string>)][0]
            if (v) onChange(String(v))
          }}
          renderEmptyState={() => <p className="p-6 text-center text-sm text-muted">{t('metrics.noMatch', { query: q })}</p>}
        >
          {list.map((m) => (
            <ListBox.Item key={m.name} id={m.name} textValue={`${m.name}, ${m.type}, ${m.series} series`}>
              <span className="flex min-w-0 flex-1 flex-col gap-1 py-0.5">
                <span className="flex items-center gap-2">
                  <span className="truncate font-mono text-[13px]">{m.name}</span>
                  <Chip size="sm" variant="soft" className="shrink-0">
                    {m.type}
                  </Chip>
                  {m.unit && <span className="shrink-0 text-xs text-muted">{m.unit}</span>}
                </span>
                {m.help && <span className="truncate text-xs text-muted">{m.help}</span>}
                <span className="flex items-center gap-2 text-xs">
                  <span className="h-1 w-24 overflow-hidden rounded-full bg-default" aria-hidden>
                    <span className={`block h-full ${m.series >= highCardinality ? 'bg-warning' : 'bg-accent'}`} style={{ width: `${Math.max(3, Math.sqrt(m.series / max) * 100)}%` }} />
                  </span>
                  <span className={`tabular-nums ${m.series >= highCardinality ? 'font-medium text-warning' : 'text-muted'}`}>
                    {t('metrics.series', { count: fmt.format(m.series) })}{m.series >= highCardinality ? t('metrics.highCard') : ''}
                  </span>
                </span>
              </span>
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </div>
      {selected?.labels?.length ? (
        <div className="flex flex-col gap-1.5 text-xs">
          <span className="text-muted">{t('metrics.labelsBy', { name: selected.name })}</span>
          <ul className="flex flex-wrap gap-1.5" aria-label={t('metrics.labelsOf', { name: selected.name })}>
            {selected.labels.map((l) => (
              <li key={l.name}>
                <Chip size="sm" variant="secondary">
                  <span className="font-mono">{l.name}</span> <span className="tabular-nums text-muted">{fmt.format(l.values)}</span>
                </Chip>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
