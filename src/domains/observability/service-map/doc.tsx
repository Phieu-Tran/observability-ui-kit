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

function Route() {
  const [sel, setSel] = useState<string>()
  return <ServiceMap aria-label="Services" nodes={NODES} edges={EDGES} highlightPath selectedId={sel} onSelect={(id) => setSel((s) => (s === id ? undefined : id))} maxPerColumn={4} />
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
        { name: 'highlightPath', type: 'boolean', description: 'Hover, focus or select a node: its callers all the way up and what it calls all the way down light up, lines included; the rest fades.' },
        { name: 'path', type: 'string[]', description: 'A known route in call order (one trace, a failing request): those nodes and the calls between them light up.' },
        { name: 'nodeWidth', type: 'number | "auto"', default: '168', description: 'Node width in px; "auto" fits the longest label (168 to 360 px), for Kubernetes workloads and FQDNs. A cut name shows in full on hover.' },
      ],
    },
  ],
  a11y: ['With highlightPath or path, a polite live line says which route is lit ("Route through checkout: 5 services").', 'Nodes are buttons named with status, metric and what they call, so the graph is usable without seeing the lines.', 'Lines and group boxes are decorative; the map scrolls sideways on small screens.'],
  demos: [
    { title: 'Map with groups and folding', Demo: Selectable },
    { title: 'Light up the route', description: 'Hover or tab to a node: everything on the way to it and from it stays bright. Selecting one keeps its route lit.', Demo: Route },
    {
      title: 'A known path',
      description: 'One failing request, as a trace saw it.',
      Demo: () => <ServiceMap aria-label="Failing request" nodes={NODES.slice(0, 7)} edges={EDGES.filter((e) => NODES.slice(0, 7).some((n) => n.id === e.to))} path={['web', 'gw', 'checkout', 'billing', 'pg']} />,
    },
    {
      title: 'Long names, nodeWidth="auto"',
      description: 'Kubernetes workloads keep their full names; the map scrolls sideways when it is wider than the page.',
      Demo: () => (
        <ServiceMap
          aria-label="Checkout in Kubernetes"
          nodeWidth="auto"
          nodes={[
            { id: 'ing', label: 'ingress-nginx-controller', status: 'ok' },
            { id: 'co', label: 'checkout-api.checkout.svc.cluster.local', status: 'warning', metric: 'p95 840 ms' },
            { id: 'bi', label: 'billing-api.billing.svc.cluster.local', status: 'ok' },
            { id: 'pg', label: 'postgres-primary-0.postgres-headless', status: 'critical', metric: '12% errors' },
          ]}
          edges={[
            { from: 'ing', to: 'co' },
            { from: 'co', to: 'bi' },
            { from: 'bi', to: 'pg', status: 'critical' },
          ]}
        />
      ),
    },
    { title: 'Small, no folding', Demo: () => <ServiceMap aria-label="Checkout path" nodes={NODES.slice(0, 7)} edges={EDGES.filter((e) => NODES.slice(0, 7).some((n) => n.id === e.to))} /> },
  ],
}
