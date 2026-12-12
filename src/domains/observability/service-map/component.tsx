'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { tv } from 'tailwind-variants'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

export type MapStatus = 'ok' | 'warning' | 'critical' | 'unknown'

export interface MapNode {
  id: string
  label: string
  status: MapStatus
  /** One short line: "612 ms p95 · 2.4% errors". */
  metric?: string
  /** Nodes with the same group are boxed together in each column (team, environment, namespace). */
  group?: string
  /** False for things you call but do not monitor (an external API, a managed DB): drawn dashed. */
  instrumented?: boolean
  icon?: ReactNode
}

export interface MapEdge {
  from: string
  to: string
  /** Calls failing or slow: the line turns warning / danger. */
  status?: MapStatus
}

export interface ServiceMapProps extends DomProps {
  nodes: MapNode[]
  edges: MapEdge[]
  'aria-label': string
  onSelect?: (id: string) => void
  selectedId?: string
  /** Per column, show at most this many healthy nodes; the rest fold into a "+N services" node you can open (New Relic clustering). */
  maxPerColumn?: number
  /**
   * Light up the whole route through a node: everything that calls it (all the way up) and everything it calls (all
   * the way down), lines included; the rest fades. Follows the hovered or focused node, else `selectedId`.
   */
  highlightPath?: boolean
  /** A route you already know, in call order (a trace, a failing request): those nodes and the calls between them light up. */
  path?: string[]
  /**
   * Width of a node in px (default 168). "auto" sizes every node to the longest label, between 168 and 360 px, so long
   * names (Kubernetes workloads, FQDNs) are not cut. A cut name still shows in full on hover.
   */
  nodeWidth?: number | 'auto'
}

/** Every node a node reaches, following calls downstream ("down") or callers upstream ("up"). Cycles are safe. */
export function reachable(id: string, edges: MapEdge[], dir: 'up' | 'down') {
  const seen = new Set<string>()
  const stack = [id]
  while (stack.length) {
    const cur = stack.pop()!
    for (const e of edges) {
      const next = dir === 'down' ? (e.from === cur ? e.to : null) : e.to === cur ? e.from : null
      if (next && next !== id && !seen.has(next)) {
        seen.add(next)
        stack.push(next)
      }
    }
  }
  return seen
}

/** The nodes and calls on the route through `id`: its callers up to the roots, and what it calls down to the leaves. */
export function routeThrough(id: string, edges: MapEdge[]) {
  const up = reachable(id, edges, 'up')
  const down = reachable(id, edges, 'down')
  const nodes = new Set([id, ...up, ...down])
  const edgeKeys = new Set(
    edges
      .filter((e) => (up.has(e.from) && (up.has(e.to) || e.to === id)) || ((e.from === id || down.has(e.from)) && down.has(e.to)))
      .map((e) => `${e.from}>${e.to}`),
  )
  return { nodes, edges: edgeKeys }
}

const NODE_W = 168
const NODE_W_MAX = 360
/** Room for a label of this many characters: 13 px mono is ~7.9 px a character, plus the bar, the icon and padding. */
const widthFor = (chars: number, icon: boolean) => Math.ceil(chars * 7.9 + (icon ? 56 : 34))
const NODE_H = 58
const COL_GAP = 48
const ROW_GAP = 20
const PAD = 18

const card = tv({
  base: 'absolute flex items-center gap-2.5 overflow-hidden rounded-xl bg-surface ps-3 pe-2 text-start shadow-surface outline-none transition-[box-shadow,opacity] duration-150 focus-visible:ring-2 focus-visible:ring-focus motion-reduce:transition-none',
  variants: {
    instrumented: { true: '', false: 'border border-dashed border-muted bg-transparent shadow-none' },
    selected: { true: 'ring-2 ring-accent' },
    dim: { true: 'opacity-70 shadow-none' },
  },
})
const BAR: Record<MapStatus, string> = { ok: 'bg-accent/45', warning: 'bg-warning', critical: 'bg-danger', unknown: 'bg-default' }
const EDGE: Record<MapStatus, string> = { ok: 'var(--muted)', warning: 'var(--warning)', critical: 'var(--danger)', unknown: 'var(--muted)' }
const RANK: Record<MapStatus, number> = { critical: 0, warning: 1, unknown: 2, ok: 3 }

/** Columns by call depth: callers on the left, what they call to the right. */
function layers(nodes: MapNode[], edges: MapEdge[]) {
  const depth = new Map(nodes.map((n) => [n.id, 0]))
  // Longest path from a root, bounded so a cycle cannot loop forever.
  for (let pass = 0; pass < nodes.length; pass++) {
    let changed = false
    for (const e of edges) {
      const d = (depth.get(e.from) ?? 0) + 1
      if (depth.has(e.to) && d > depth.get(e.to)! && d < nodes.length) {
        depth.set(e.to, d)
        changed = true
      }
    }
    if (!changed) break
  }
  const cols: MapNode[][] = []
  for (const n of nodes) (cols[depth.get(n.id)!] ??= []).push(n)
  // Group members together, worst first inside a group.
  return cols.map((c) => c.sort((a, b) => (a.group ?? '').localeCompare(b.group ?? '') || RANK[a.status] - RANK[b.status]))
}

/**
 * Services and what they call, laid out left to right by call depth (CloudWatch Application Map, New Relic trace map):
 * status bar on every node, failing calls in colour, groups boxed, unmonitored dependencies dashed, quiet healthy nodes
 * folded into "+N". Nodes are buttons whose names say what they call, so the map also works without seeing the lines.
 */
export function ServiceMap({ nodes, edges, 'aria-label': ariaLabel, onSelect, selectedId, maxPerColumn = 6, highlightPath, path, nodeWidth = NODE_W, ...rest }: ServiceMapProps) {
  const { t } = useKitI18n()
  const nodeW = useMemo(
    () => (nodeWidth === 'auto' ? Math.min(NODE_W_MAX, Math.max(NODE_W, ...nodes.map((n) => widthFor(n.label.length, Boolean(n.icon))))) : Math.max(80, nodeWidth)),
    [nodeWidth, nodes],
  )
  const [expanded, setExpanded] = useState<Set<number>>(new Set())
  const [pointed, setPointed] = useState<string | null>(null)
  const cols = useMemo(() => layers(nodes, edges), [nodes, edges])

  // What is lit: a given route wins; otherwise the route through the pointed-at (or selected) node.
  const focusId = highlightPath ? (pointed ?? selectedId ?? null) : null
  const lit = useMemo(() => {
    if (path && path.length) {
      const keys = new Set<string>()
      for (let i = 1; i < path.length; i++) keys.add(`${path[i - 1]}>${path[i]}`)
      return { nodes: new Set(path), edges: keys, through: null as string | null }
    }
    if (focusId && nodes.some((n) => n.id === focusId)) return { ...routeThrough(focusId, edges), through: focusId }
    return null
  }, [path, focusId, nodes, edges])

  // Fold the quiet tail of a long column into one node.
  const shown = cols.map((c, ci) => {
    if (expanded.has(ci) || c.length <= maxPerColumn) return { list: c, folded: 0 }
    const keep = [...c].sort((a, b) => Number(lit?.nodes.has(b.id) ?? 0) - Number(lit?.nodes.has(a.id) ?? 0) || RANK[a.status] - RANK[b.status]).slice(0, maxPerColumn - 1)
    return { list: c.filter((n) => keep.includes(n)), folded: c.length - keep.length }
  })

  const pos = new Map<string, { x: number; y: number }>()
  shown.forEach(({ list }, ci) => list.forEach((n, ri) => pos.set(n.id, { x: PAD + ci * (nodeW + COL_GAP), y: PAD + ri * (NODE_H + ROW_GAP) })))
  const rowsMax = Math.max(1, ...shown.map((s) => s.list.length + (s.folded ? 1 : 0)))
  const width = PAD * 2 + cols.length * nodeW + (cols.length - 1) * COL_GAP
  const height = PAD * 2 + rowsMax * NODE_H + (rowsMax - 1) * ROW_GAP

  // Group boxes, per column, only where two or more members sit together (a box around one node is noise).
  const boxes = shown.flatMap(({ list }, ci) => {
    const groups = [...new Set(list.map((n) => n.group).filter(Boolean))] as string[]
    return groups.filter((g) => list.filter((n) => n.group === g).length > 1).map((g) => {
      const ys = list.filter((n) => n.group === g).map((n) => pos.get(n.id)!.y)
      return { key: `${ci}-${g}`, label: g, x: PAD + ci * (nodeW + COL_GAP) - 6, y: Math.min(...ys) - 6, h: Math.max(...ys) - Math.min(...ys) + NODE_H + 12 }
    })
  })

  const byId = new Map(nodes.map((n) => [n.id, n]))
  const calls = (id: string) => edges.filter((e) => e.from === id).map((e) => byId.get(e.to)?.label ?? e.to)

  return (
    <div {...rest} className="w-full overflow-x-auto" role="group" aria-label={ariaLabel}>
      <div className="relative" style={{ width, height: height + 8 }}>
        {boxes.map((b) => (
          <div key={b.key} className="absolute rounded-2xl border border-dashed border-separator" style={{ left: b.x, top: b.y, width: nodeW + 12, height: b.h }} aria-hidden>
            <span className="absolute -top-2 start-3 bg-surface px-1 text-[10px] font-medium tracking-wide text-muted uppercase">{b.label}</span>
          </div>
        ))}
        <svg className="pointer-events-none absolute inset-0" width={width} height={height} aria-hidden>
          <defs>
            {(['ok', 'warning', 'critical', 'lit'] as const).map((s) => (
              <marker key={s} id={`sm-arrow-${s}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M0 0 L8 4 L0 8 z" fill={s === 'lit' ? 'var(--accent)' : EDGE[s]} />
              </marker>
            ))}
          </defs>
          {edges.map((e) => {
            const a = pos.get(e.from)
            const b = pos.get(e.to)
            if (!a || !b) return null
            const x1 = a.x + nodeW
            const y1 = a.y + NODE_H / 2
            const x2 = b.x
            const y2 = b.y + NODE_H / 2
            const mid = (x1 + x2) / 2
            const st = e.status ?? 'ok'
            const on = lit?.edges.has(`${e.from}>${e.to}`)
            // On the route: healthy calls take the accent so the route reads as one line; failing calls keep their colour.
            const stroke = on && (st === 'ok' || st === 'unknown') ? 'var(--accent)' : EDGE[st]
            return (
              <path
                key={`${e.from}-${e.to}`}
                data-lit={on ? 'true' : undefined}
                d={`M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2 - 2},${y2}`}
                fill="none"
                stroke={stroke}
                strokeOpacity={lit ? (on ? 1 : 0.12) : st === 'ok' ? 0.3 : 0.9}
                strokeWidth={on ? 2.5 : st === 'ok' ? 1.25 : 2}
                markerEnd={`url(#sm-arrow-${on && (st === 'ok' || st === 'unknown') ? 'lit' : st === 'unknown' ? 'ok' : st})`}
                className="transition-[stroke-opacity,stroke-width] duration-150 motion-reduce:transition-none"
              />
            )
          })}
        </svg>
        {shown.map(({ list, folded }, ci) => (
          <div key={ci}>
            {list.map((n) => {
              const p = pos.get(n.id)!
              const out = calls(n.id)
              const name = `${n.label}: ${t(`health.${n.status}`)}${n.metric ? `, ${n.metric}` : ''}${n.instrumented === false ? `, ${t('map.notInstrumented')}` : ''}${out.length ? `, ${t('map.calls', { names: out.join(', ') })}` : ''}`
              const dim = lit && !lit.nodes.has(n.id)
              return (
                <button
                  key={n.id}
                  type="button"
                  aria-label={name}
                  aria-current={selectedId === n.id ? 'true' : undefined}
                  onClick={() => onSelect?.(n.id)}
                  onMouseEnter={highlightPath ? () => setPointed(n.id) : undefined}
                  onMouseLeave={highlightPath ? () => setPointed(null) : undefined}
                  onFocus={highlightPath ? () => setPointed(n.id) : undefined}
                  onBlur={highlightPath ? () => setPointed(null) : undefined}
                  data-lit={lit?.nodes.has(n.id) ? 'true' : undefined}
                  className={card({ instrumented: n.instrumented !== false, selected: selectedId === n.id, dim: Boolean(dim) })}
                  style={{ left: p.x, top: p.y, width: nodeW, height: NODE_H }}
                >
                  <span className={`absolute inset-y-0 start-0 w-1 ${n.instrumented === false ? 'bg-transparent' : BAR[n.status]}`} aria-hidden />
                  {n.icon && <span className="flex text-muted [&>svg]:size-4" aria-hidden>{n.icon}</span>}
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-mono text-[13px]" title={n.label}>
                      {n.label}
                    </span>
                    <span className={`truncate text-xs ${n.status === 'critical' ? 'text-danger' : n.status === 'warning' ? 'text-warning' : 'text-muted'}`}>
                      {n.instrumented === false ? t('map.notInstrumented') : (n.metric ?? t(`health.${n.status}`))}
                    </span>
                  </span>
                </button>
              )
            })}
            {folded > 0 && (
              <button
                type="button"
                onClick={() => setExpanded((s) => new Set(s).add(ci))}
                className="absolute flex items-center justify-center rounded-xl bg-surface-secondary text-sm text-muted outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus"
                style={{ left: PAD + ci * (nodeW + COL_GAP), top: PAD + list.length * (NODE_H + ROW_GAP), width: nodeW, height: NODE_H }}
              >
                {t('map.folded', { count: folded })}
              </button>
            )}
          </div>
        ))}
      </div>
      {lit && (
        <p className="sr-only" aria-live="polite">
          {lit.through
            ? t('map.route', { name: byId.get(lit.through)?.label ?? lit.through, count: lit.nodes.size })
            : t('map.path', { names: (path ?? []).map((id) => byId.get(id)?.label ?? id).join(' → ') })}
        </p>
      )}
    </div>
  )
}
