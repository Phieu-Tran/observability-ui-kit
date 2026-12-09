import { useLayoutEffect, useState, type ReactNode } from 'react'
import { Button, Table } from '@heroui/react'
import { ChartLine, LayoutList } from '@gravity-ui/icons'

/** Series color by fixed slot (never by rank). Slots beyond 8 should fold into "Other". */
export const seriesColor = (slot: number) => `var(--chart-${(slot % 8) + 1})`

export function niceTicks(min: number, max: number, count = 4): number[] {
  if (max === min) max = min + 1
  const raw = (max - min) / count
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
  const lo = Math.floor(min / step) * step
  const hi = Math.ceil(max / step) * step
  const out: number[] = []
  for (let v = lo; v <= hi + step / 2; v += step) out.push(Math.round(v * 1e6) / 1e6)
  return out
}

export const defaultFormat = (v: number) => new Intl.NumberFormat(undefined, { maximumFractionDigits: 2, notation: Math.abs(v) >= 10000 ? 'compact' : 'standard' }).format(v)

export interface TooltipRow {
  name: string
  value: string
  color?: string
}

/** Floating tooltip positioned in the chart's own box (HTML, so text wears text tokens). */
export function ChartTooltip({ x, y, title, rows, width }: { x: number; y: number; title?: ReactNode; rows: TooltipRow[]; width: number }) {
  const flip = x > width * 0.6
  return (
    <div
      role="presentation"
      className="pointer-events-none absolute z-10 min-w-32 rounded-xl border border-separator bg-surface px-3 py-2 text-xs shadow-lg"
      style={{ left: flip ? undefined : x + 12, right: flip ? width - x + 12 : undefined, top: Math.max(0, y - 12) }}
    >
      {title && <div className="mb-1 font-medium text-foreground">{title}</div>}
      <ul className="flex flex-col gap-0.5">
        {rows.map((r) => (
          <li key={r.name} className="flex items-center gap-2">
            {r.color && <span className="inline-block size-2 rounded-full" style={{ background: r.color }} aria-hidden />}
            <span className="text-muted">{r.name}</span>
            <span className="ms-auto ps-3 font-medium tabular-nums text-foreground">{r.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Chart / table switch: every chart has a table view (relief rule for low-contrast slots). */
export function ChartFrame({
  title,
  description,
  table,
  children,
  actions,
}: {
  title?: ReactNode
  description?: ReactNode
  table: { columns: string[]; rows: (string | number)[][] }
  children: ReactNode
  actions?: ReactNode
}) {
  const [asTable, setAsTable] = useState(false)
  return (
    <figure className="flex w-full flex-col gap-3">
      {(
        <div className="flex items-start justify-between gap-3">
          <figcaption className="flex flex-col">
            {title && <span className="text-sm font-semibold text-foreground">{title}</span>}
            {description && <span className="text-xs text-muted">{description}</span>}
          </figcaption>
          <div className="flex items-center gap-2">
            {actions}
            <Button
              size="sm"
              variant="ghost"
              isIconOnly
              aria-label={asTable ? 'Show chart' : 'Show data table'}
              aria-pressed={asTable}
              onPress={() => setAsTable((v) => !v)}
            >
              {asTable ? <ChartLine /> : <LayoutList />}
            </Button>
          </div>
        </div>
      )}
      {asTable ? (
        <Table variant="secondary">
          <Table.ScrollContainer className="max-h-80">
            <Table.Content aria-label={typeof title === 'string' ? `${title} data` : 'Chart data'}>
              <Table.Header>
                {table.columns.map((c, i) => (
                  <Table.Column key={c} isRowHeader={i === 0}>
                    {c}
                  </Table.Column>
                ))}
              </Table.Header>
              <Table.Body>
                {table.rows.map((r, i) => (
                  <Table.Row key={i}>
                    {r.map((cell, j) => (
                      <Table.Cell key={j} className={j ? 'tabular-nums' : undefined}>
                        {cell}
                      </Table.Cell>
                    ))}
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Content>
          </Table.ScrollContainer>
        </Table>
      ) : (
        children
      )}
    </figure>
  )
}

/** Width of an element, kept in sync with ResizeObserver (charts draw in real pixels so text never stretches). */
export function useWidth<T extends HTMLElement>(fallback = 600) {
  const [el, setEl] = useState<T | null>(null)
  const [width, setWidth] = useState(fallback)
  useLayoutEffect(() => {
    if (!el) return
    const update = () => setWidth(el.getBoundingClientRect().width || fallback)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [el, fallback])
  return [setEl, width] as const
}
