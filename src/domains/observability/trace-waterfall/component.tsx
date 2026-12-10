'use client'

import { useMemo, type HTMLAttributes } from 'react'
import { ListBox, Tooltip } from '@heroui/react'
import { CircleExclamation } from '@gravity-ui/icons'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

/**
 * A hover-only tooltip trigger: Tooltip.Trigger renders a focusable role="button"; inside a labelled image or a list
 * option that nests one interactive element in another (axe nested-interactive), so drop the role and tab stop.
 * The information is in the parent's accessible name already.
 */
const passive = (props: HTMLAttributes<HTMLDivElement>) => <div {...props} role={undefined} tabIndex={undefined} />


export interface WaterfallSpan {
  id: string
  parent?: string
  service: string
  name: string
  /** Start offset from the trace start, in ms. */
  start: number
  duration: number
  error?: boolean
}

export interface TraceWaterfallProps extends DomProps {
  spans: WaterfallSpan[]
  selectedId?: string
  onSelect?: (id: string) => void
  /** Palette slot per service; defaults to the order services first appear. */
  serviceSlot?: (service: string) => number
  'aria-label'?: string
}

/**
 * Spans in tree order (parents before children, siblings by start) with their depth. A span whose parent is not in
 * the list (real traces often lose spans) becomes a root marked `orphan`, so it is still drawn; cycles are cut.
 */
export function treeOrder(spans: WaterfallSpan[]) {
  const ids = new Set(spans.map((s) => s.id))
  const rootOf = (s: WaterfallSpan) => (s.parent !== undefined && ids.has(s.parent) && s.parent !== s.id ? s.parent : undefined)
  const kids = new Map<string | undefined, WaterfallSpan[]>()
  for (const s of spans) kids.set(rootOf(s), [...(kids.get(rootOf(s)) ?? []), s])
  const out: { s: WaterfallSpan; d: number; orphan: boolean }[] = []
  const seen = new Set<string>()
  const walk = (parent: string | undefined, d: number) =>
    [...(kids.get(parent) ?? [])]
      .sort((a, b) => a.start - b.start)
      .forEach((s) => {
        if (seen.has(s.id)) return
        seen.add(s.id)
        out.push({ s, d, orphan: d === 0 && s.parent !== undefined })
        walk(s.id, d + 1)
      })
  walk(undefined, 0)
  // Spans only reachable through a cycle (a → b → a) are still shown, as roots.
  for (const s of spans) if (!seen.has(s.id)) {
    seen.add(s.id)
    out.push({ s, d: 0, orphan: true })
  }
  return out
}

/**
 * A distributed trace as a waterfall (Jaeger / Tempo / Datadog APM): spans in tree order on one time axis,
 * coloured by service, errors in red with an icon, durations beside the bars, and keyboard selection.
 */
export function TraceWaterfall({ spans, selectedId, onSelect, serviceSlot, 'aria-label': ariaLabelIn, ...rest }: TraceWaterfallProps) {
  const { t } = useKitI18n()
  const ariaLabel = ariaLabelIn ?? t('trace.spans')
  const rows = useMemo(() => treeOrder(spans), [spans])
  const total = Math.max(1, ...spans.map((s) => s.start + s.duration))
  const services = [...new Set(rows.map((r) => r.s.service))]
  const slot = serviceSlot ?? ((s: string) => services.indexOf(s))
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * total))

  return (
    <div {...rest} className="flex flex-col gap-2">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted" aria-label={t('services.label')}>
        {services.map((s) => (
          <li key={s} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm" style={{ background: `var(--chart-${(slot(s) % 8) + 1})` }} aria-hidden />
            {s}
          </li>
        ))}
      </ul>
      {/* Phones show only the start and end of the axis; the middle ticks would overlap. */}
      <div className="grid grid-cols-[minmax(10rem,14rem)_1fr] gap-3 text-xs text-muted" aria-hidden>
        <span>{t('trace.span')}</span>
        <div className="relative h-4">
          {ticks.map((v, i) => (
            <span key={i} className={`absolute whitespace-nowrap tabular-nums ${i === 0 ? '' : i === 4 ? '-translate-x-full' : 'hidden -translate-x-1/2 sm:inline'}`} style={{ left: `${i * 25}%` }}>
              {v} ms
            </span>
          ))}
        </div>
      </div>
      <ListBox
        aria-label={ariaLabel}
        selectionMode="single"
        disallowEmptySelection={Boolean(selectedId)}
        selectedKeys={selectedId ? [selectedId] : []}
        onSelectionChange={(k) => {
          const id = k === 'all' ? undefined : [...k][0]
          if (id !== undefined) onSelect?.(String(id))
        }}
        className="flex flex-col gap-1 p-0"
      >
        {rows.map(({ s, d, orphan }) => {
          const left = (s.start / total) * 100
          const width = Math.max(0.8, (s.duration / total) * 100)
          const color = s.error ? 'var(--danger)' : `var(--chart-${(slot(s.service) % 8) + 1})`
          return (
            <ListBox.Item
              key={s.id}
              id={s.id}
              textValue={`${s.name}, ${s.service}, ${s.duration.toFixed(0)} ms${s.error ? ', error' : ''}${orphan ? ', parent span missing' : ''}`}
              className="grid w-full grid-cols-[minmax(10rem,14rem)_1fr] items-center gap-3 rounded-lg px-1 py-1 data-[selected=true]:bg-accent-soft"
            >
              <span className="flex min-w-0 items-center gap-1.5" style={{ paddingInlineStart: d * 14 }}>
                {d > 0 && <span className="h-px w-2 shrink-0 bg-separator" aria-hidden />}
                <span className="flex min-w-0 flex-col">
                  <span className="flex items-center gap-1 truncate text-sm">
                    {s.error && <CircleExclamation className="size-3.5 shrink-0 text-danger" aria-hidden />}
                    <span className="truncate">{s.name}</span>
                  </span>
                  <span className="truncate text-xs text-muted">
                    {s.service}
                    {orphan && ' · parent missing'}
                  </span>
                </span>
              </span>
              <span className="relative h-5">
                <span className="absolute inset-y-0 start-0 end-0 rounded bg-default/40" aria-hidden />
                <Tooltip delay={0}>
                  <Tooltip.Trigger render={passive} aria-hidden className="absolute top-0.5 h-4 rounded" style={{ insetInlineStart: `${left}%`, width: `${width}%`, background: color }} />
                  <Tooltip.Content>
                    <p className="text-xs">
                      {s.name}: {s.duration.toFixed(1)} ms, starts at {s.start.toFixed(1)} ms
                    </p>
                  </Tooltip.Content>
                </Tooltip>
                <span
                  className="absolute top-0.5 text-xs whitespace-nowrap text-muted tabular-nums"
                  style={left + width > 82 ? { insetInlineEnd: `calc(${100 - left}% + 6px)` } : { insetInlineStart: `calc(${left + width}% + 6px)` }}
                  aria-hidden
                >
                  {s.duration.toFixed(0)} ms
                </span>
              </span>
            </ListBox.Item>
          )
        })}
      </ListBox>
    </div>
  )
}
