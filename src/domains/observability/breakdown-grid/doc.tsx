import { useState } from 'react'
import type { CompositeDoc } from '../../../composites/types'
import { wave } from '../_demo'
import { BreakdownGrid } from './component'

const ITEMS = ['api-gateway', 'checkout', 'auth', 'search', 'billing', 'notifications'].map((v, i) => ({ value: v, slot: i, data: wave(i + 2, 24, [0.1, 2.4, 0.05, 0.2, 6, 0.1][i], [0.05, 0.8, 0.02, 0.1, 3, 0.05][i]) }))

function Filterable() {
  const [f, setF] = useState<string>()
  return (
    <div className="flex w-full flex-col gap-2">
      <BreakdownGrid label="service" items={ITEMS} formatValue={(v) => `${v.toFixed(1)}%`} onFilter={setF} />
      <p className="text-sm text-muted" aria-live="polite">{f ? `Would filter to service ${f}` : 'Press the funnel on a tile.'}</p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'breakdown-grid',
  name: 'BreakdownGrid',
  group: 'Observability',
  description: 'One metric split by every value of a label as small multiples, highest first: see which service, region or status code moves without writing a query, then filter to it.',
  covers: ['Grafana Metrics Drilldown (breakdown)', 'Netdata NIDL dimensions', 'Honeycomb group by'],
  builtFrom: ['Sparkline', 'Button'],
  props: [
    {
      component: 'BreakdownGrid',
      rows: [
        { name: 'label / items', type: 'string / { value, data, slot? }[]', description: 'slot keeps each value in its categorical colour.' },
        { name: 'summary', type: '"latest" | "avg" | "max"', default: '"latest"', description: 'Headline number and sort.' },
        { name: 'onFilter', type: '(value) => void', description: 'Adds a filter button per tile.' },
      ],
    },
  ],
  a11y: ['A list of tiles; each sparkline has a spoken summary and the filter button names the value.'],
  demos: [
    { title: 'Error rate by service', Demo: Filterable },
    { title: 'Max, read-only', Demo: () => <BreakdownGrid label="service" items={ITEMS.slice(0, 4)} summary="max" /> },
  ],
}
