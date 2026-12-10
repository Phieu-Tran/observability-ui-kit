import { useState } from 'react'
import type { CompositeDoc } from '../../../composites/types'
import { CompareSelection, type CompareDimension } from './component'

const DIMS: CompareDimension[] = [
  { key: 'http.route', values: [{ value: '/charge', selected: 620, baseline: 1000 }, { value: '/cart', selected: 100, baseline: 3000 }, { value: '/checkout', selected: 180, baseline: 2500 }] },
  { key: 'service.version', values: [{ value: 'v2.14.0', selected: 910, baseline: 4500 }, { value: 'v2.13.2', selected: 90, baseline: 5500 }] },
  { key: 'region', values: [{ value: 'ap-southeast-1', selected: 520, baseline: 4000 }, { value: 'eu-central-1', selected: 280, baseline: 3500 }, { value: 'us-east-1', selected: 200, baseline: 2500 }] },
]

function Filterable() {
  const [f, setF] = useState<string>()
  return (
    <div className="flex w-full flex-col gap-2">
      <CompareSelection dimensions={DIMS} onFilter={(k, v) => setF(`${k}:${v}`)} />
      <p className="text-sm text-muted" aria-live="polite">{f ? `Would filter by ${f}` : 'Press a value to filter by it.'}</p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'compare-selection',
  name: 'CompareSelection',
  group: 'Observability',
  description: 'What is different about the events you selected (a box on a heatmap) compared with all the others, attribute by attribute, most different first. Selection and baseline keep fixed colours; every share is also written out.',
  covers: ['Honeycomb BubbleUp', 'Datadog Watchdog insights', 'Dynatrace Davis comparisons'],
  builtFrom: ['Button', 'chart palette (slots 1 and 2)'],
  props: [
    {
      component: 'CompareSelection',
      rows: [
        { name: 'dimensions', type: '{ key, values: { value, selected, baseline }[] }[]', description: 'Counts per value inside the selection and outside it.' },
        { name: 'onFilter', type: '(key, value) => void', description: 'Values become buttons that add a filter.' },
        { name: 'maxValues', type: 'number', default: '5', description: 'Values per attribute, the most over-represented first.' },
      ],
    },
  ],
  a11y: ['Every value is a sentence: "route = /charge: 62% of selection, 10% of baseline"; the bars are decorative.', 'Attributes are ordered by how different they are, and the difference is written as a percentage.'],
  demos: [
    { title: 'Slow requests vs the rest', Demo: Filterable },
    { title: 'Read-only, 2 values each', Demo: () => <CompareSelection dimensions={DIMS} maxValues={2} selectionLabel="Errors" baselineLabel="Successes" /> },
  ],
}
