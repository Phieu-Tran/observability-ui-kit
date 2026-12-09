import { useState } from 'react'
import type { CompositeDoc } from '../../../composites/types'
import { TraceWaterfall, type WaterfallSpan } from './component'

const SPANS: WaterfallSpan[] = [
  { id: 's1', service: 'api-gateway', name: 'POST /api/checkout', start: 0, duration: 742 },
  { id: 's2', parent: 's1', service: 'auth', name: 'VerifyToken', start: 4, duration: 38 },
  { id: 's3', parent: 's1', service: 'checkout', name: 'CreateOrder', start: 46, duration: 660 },
  { id: 's4', parent: 's3', service: 'checkout', name: 'SELECT cart', start: 52, duration: 44 },
  { id: 's5', parent: 's3', service: 'billing', name: 'ChargeCard', start: 102, duration: 540, error: true },
  { id: 's6', parent: 's5', service: 'billing', name: 'POST card-processor', start: 110, duration: 520, error: true },
  { id: 's7', parent: 's3', service: 'notifications', name: 'SendReceipt', start: 650, duration: 48 },
]

function Demo() {
  const [sel, setSel] = useState('s5')
  return (
    <div className="flex w-full flex-col gap-2">
      <TraceWaterfall spans={SPANS} selectedId={sel} onSelect={setSel} />
      <p className="text-sm text-muted">Selected: {SPANS.find((s) => s.id === sel)?.name}</p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'trace-waterfall',
  name: 'TraceWaterfall',
  group: 'Observability',
  description: 'A distributed trace as a waterfall: spans in tree order on one time axis, coloured by service with a legend, errors in red with an icon, durations beside the bars, and keyboard selection.',
  covers: ['Jaeger / Tempo trace view', 'Datadog APM flame-waterfall'],
  builtFrom: ['ListBox', 'Tooltip', 'chart palette tokens'],
  props: [
    {
      component: 'TraceWaterfall',
      rows: [
        { name: 'spans', type: '{ id, parent?, service, name, start, duration, error? }[]', description: 'Any order; the tree comes from parent ids.' },
        { name: 'selectedId / onSelect', type: 'string / (id) => void', description: 'Selected span.' },
        { name: 'serviceSlot', type: '(service) => number', description: 'Fix a palette slot per service across pages.' },
      ],
    },
  ],
  a11y: ['Spans are ListBox options named "ChargeCard, billing, 540 ms, error"; ↑/↓ move, Enter selects.', 'Errors have an icon as well as the red bar.'],
  demos: [
    { title: 'Checkout with a failing charge', Demo },
    { title: 'Read-only, fixed service colours', Demo: () => <TraceWaterfall spans={SPANS.slice(0, 4)} serviceSlot={(s) => ({ 'api-gateway': 0, auth: 2, checkout: 6 })[s] ?? 3} /> },
  ],
}
