'use client'

import { useState, type ReactNode } from 'react'
import { Breadcrumbs } from '@heroui/react'
import { ResponsiveContainer, Tooltip, Treemap } from 'recharts'
import { ChartFrame, defaultFormat, seriesColor } from '../_chart/core'
import { useChartMotion } from '../_chart/recharts'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface TreemapNode {
  id: string
  name: string
  /** Size of a leaf; a parent's size is the sum of its children. */
  value?: number
  children?: TreemapNode[]
  slot?: number
}

export interface TreemapChartProps extends DomProps {
  data: TreemapNode[]
  title?: ReactNode
  description?: ReactNode
  formatValue?: (v: number) => string
  height?: number
  /** Click a box with children to zoom into it; a breadcrumb goes back. Default true. */
  drillDown?: boolean
  onSelect?: (node: TreemapNode) => void
  actions?: ReactNode
}

const sizeOf = (n: TreemapNode): number => (n.children?.length ? n.children.reduce((a, c) => a + sizeOf(c), 0) : (n.value ?? 0))

interface CellProps {
  x?: number
  y?: number
  width?: number
  height?: number
  depth?: number
  index?: number
  name?: string
  size?: number
  color?: string
  hasChildren?: boolean
}

/** Parts of a whole as nested boxes sized by value (storage by folder, spend by team, bundle size), with drill-down and a table view. */
export function TreemapChart({ data, title, description, formatValue = defaultFormat, height = 320, drillDown = true, onSelect, actions, ...rest }: TreemapChartProps) {
  const { t, number } = useKitI18n()
  const motion = useChartMotion()
  const [path, setPath] = useState<TreemapNode[]>([])
  const level = path.length ? (path[path.length - 1].children ?? []) : data
  const total = level.reduce((a, n) => a + sizeOf(n), 0) || 1
  // Colours follow the top-level box, so zooming in keeps them.
  const topSlot = new Map(data.map((n, i) => [n.id, n.slot ?? i]))
  const colorAt = (n: TreemapNode, i: number) => seriesColor(path.length ? (topSlot.get(path[0].id) ?? 0) : (n.slot ?? i))
  const items = level.map((n, i) => ({ name: n.name, size: sizeOf(n), color: colorAt(n, i), hasChildren: Boolean(n.children?.length), node: n }))
  const pct = (v: number) => `${number((v / total) * 100, { maximumFractionDigits: 1 })}%`
  const table = { columns: [t('chart.item'), t('chart.value'), t('chart.share')], rows: items.map((it) => [it.name, formatValue(it.size), pct(it.size)]) }

  const open = (i: number) => {
    const it = items[i]
    if (!it) return
    onSelect?.(it.node)
    if (drillDown && it.hasChildren) setPath((p) => [...p, it.node])
  }

  const Cell = ({ x = 0, y = 0, width = 0, height: h = 0, index = 0, name, size = 0, color, hasChildren, depth }: CellProps) => {
    if (depth !== 1 || width <= 0 || h <= 0) return null
    const room = width > 56 && h > 34
    return (
      <g onClick={() => open(index)} style={{ cursor: hasChildren && drillDown ? 'pointer' : undefined }}>
        <rect x={x + 1} y={y + 1} width={Math.max(0, width - 2)} height={Math.max(0, h - 2)} rx={8} fill={color} fillOpacity={0.22} stroke={color} strokeOpacity={0.9} strokeWidth={1.5} />
        {room && (
          <>
            <text x={x + 10} y={y + 20} fill="var(--foreground)" fontSize={12} fontWeight={600}>
              {name && name.length * 7 > width - 16 ? `${name.slice(0, Math.max(1, Math.floor((width - 24) / 7)))}…` : name}
            </text>
            {h > 48 && (
              <text x={x + 10} y={y + 36} fill="var(--muted)" fontSize={11}>
                {formatValue(size)} · {pct(size)}
              </text>
            )}
          </>
        )}
      </g>
    )
  }

  return (
    <ChartFrame {...rest} title={title} description={description} table={table} actions={actions}>
      {path.length > 0 && (
        <Breadcrumbs onAction={(k) => setPath((p) => p.slice(0, Number(k)))}>
          <Breadcrumbs.Item id="0">{t('chart.all')}</Breadcrumbs.Item>
          {path.map((n, i) => (
            <Breadcrumbs.Item key={n.id} id={String(i + 1)}>
              {n.name}
            </Breadcrumbs.Item>
          ))}
        </Breadcrumbs>
      )}
      <div role="img" aria-label={t('chart.treemapSummary', { title: typeof title === 'string' ? title : t('chart.treemap'), items: items.map((it) => `${it.name} ${pct(it.size)}`).join(', ') })} className="w-full" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 600, height }}>
          <Treemap data={items} dataKey="size" nameKey="name" aspectRatio={4 / 3} content={<Cell />} {...motion}>
            <Tooltip
              content={(p) => {
                const it = (p.payload as unknown as { payload?: { name: string; size: number; color: string } }[] | undefined)?.[0]?.payload
                if (!p.active || !it) return null
                return (
                  <div className="rounded-2xl border border-separator bg-overlay px-3 py-2 text-xs text-overlay-foreground shadow-overlay">
                    <div className="flex items-center gap-2 font-medium">
                      <span className="size-2 rounded-full" style={{ background: it.color }} aria-hidden />
                      {it.name}
                    </div>
                    <div className="mt-1 text-muted tabular-nums">
                      {formatValue(it.size)} · {pct(it.size)}
                    </div>
                  </div>
                )
              }}
            />
          </Treemap>
        </ResponsiveContainer>
      </div>
      {drillDown && items.some((i) => i.hasChildren) && (
        // The boxes are pointer targets; keyboard and screen-reader users drill down from this list.
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('chart.drillDown')}>
          {items
            .map((it, i) => ({ it, i }))
            .filter(({ it }) => it.hasChildren)
            .map(({ it, i }) => (
              <button key={it.node.id} type="button" onClick={() => open(i)} className="rounded-full bg-default px-2.5 py-1 text-xs outline-none hover:bg-default-hover focus-visible:ring-2 focus-visible:ring-focus">
                {it.name} ›
              </button>
            ))}
        </div>
      )}
    </ChartFrame>
  )
}
