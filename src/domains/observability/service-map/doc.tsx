import { useState } from 'react'
import type { CompositeDoc } from '../../../composites/types'
import { ServiceMap, type MapEdge, type MapNode } from './component'

const NODES: MapNode[] = [
  { id: 'web', label: 'web', status: 'ok', metric: '1.2 s LCP' },
  { id: 'gw', label: 'api-gateway', status: 'ok', metric: '84 ms p95', group: 'Platform' },
  { id: 'auth', label: 'auth', status: 'ok', metric: '63 ms p95', group: 'Platform' },
  { id: 'checkout', label: 'checkout', status: 'warning', metric: '612 ms p95', group: 'Payments' },
  { id: 'billing', label: 'billing', status: 'critical', metric: '100% errors', group: 'Payments' },
  { id: 'pg', label: 'postgres', status: 'critical', metric: 'down' },
  { id: 'cards', label: 'card processor', status: 'unknown', instrumented: false },
  ...['search', 'recs', 'notify', 'media', 'geo'].map((id) => ({ id, label: id, status: 'ok' as const, metric: '40 ms p95' })),
]
const EDGES: MapEdge[] = [
  { from: 'web', to: 'gw' },
  { from: 'gw', to: 'auth' },
  { from: 'gw', to: 'checkout', status: 'warning' },
  ...['search', 'recs', 'notify', 'media', 'geo'].map((to) => ({ from: 'gw', to })),
  { from: 'checkout', to: 'billing', status: 'critical' },
  { from: 'billing', to: 'pg', status: 'critical' },
  { from: 'billing', to: 'cards' },
]

function Selectable() {
  const [sel, setSel] = useState<string>()
  return (
    <div className="flex w-full flex-col gap-2">
      <ServiceMap aria-label="Services" nodes={NODES} edges={EDGES} selectedId={sel} onSelect={setSel} maxPerColumn={4} />
      <p className="text-sm text-muted" aria-live="polite">{sel ? `Selected ${sel}` : 'Select a node. "+N" opens the folded healthy services.'}</p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'service-map',
  name: 'ServiceMap',
  group: 'Observability',
  description: 'Services and what they call, left to right by call depth: a status bar on every node, failing or slow calls in colour, groups boxed, unmonitored dependencies dashed, and quiet healthy nodes folded into "+N".',
  covers: ['AWS CloudWatch Application Map', 'New Relic trace map (clustering)', 'Datadog service map', 'Coroot service map'],
  builtFrom: ['SVG paths', 'buttons', 'semantic status tokens'],
  props: [
    {
      component: 'ServiceMap',
      rows: [
        { name: 'nodes', type: '{ id, label, status, metric?, group?, instrumented?, icon? }[]', description: 'status: ok | warning | critical | unknown. instrumented={false} draws a dashed "not instrumented" node.' },
        { name: 'edges', type: '{ from, to, status? }[]', description: 'Caller → callee. A warning / critical status colours the line.' },
        { name: 'onSelect / selectedId', type: '(id) => void / string', description: 'Open a node, usually in an EntityDrawer.' },
        { name: 'maxPerColumn', type: 'number', default: '6', description: 'Healthy nodes beyond this fold into "+N healthy services".' },
      ],
    },
  ],
  a11y: ['Nodes are buttons named with status, metric and what they call, so the graph is usable without seeing the lines.', 'Lines and group boxes are decorative; the map scrolls sideways on small screens.'],
  demos: [
    { title: 'Map with groups and folding', Demo: Selectable },
    { title: 'Small, no folding', Demo: () => <ServiceMap aria-label="Checkout path" nodes={NODES.slice(0, 7)} edges={EDGES.filter((e) => NODES.slice(0, 7).some((n) => n.id === e.to))} /> },
  ],
}
