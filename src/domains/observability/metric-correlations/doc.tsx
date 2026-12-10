import { useState } from 'react'
import type { CompositeDoc } from '../../../composites/types'
import { MINUTES, wave } from '../_demo'
import { TimeSeriesChart } from '../time-series-chart/component'
import { MetricCorrelations, type CorrelationInput } from './component'

const spike = (i: number) => (i >= 19 && i <= 23 ? 1 : 0)
const ITEMS: CorrelationInput[] = [
  { id: 'locks', name: 'pg_locks_count', source: 'postgres_exporter', data: wave(1, 30, 40, 4).map((v, i) => v + spike(i) * 190) },
  { id: 'load', name: 'node_load1', source: 'node_exporter', data: wave(2, 30, 2.1, 0.3).map((v, i) => v + spike(i) * 3.6) },
  { id: 'tps', name: 'transactions /s', source: 'postgres_exporter', data: wave(3, 30, 620, 40).map((v, i) => v + spike(i) * 300) },
  { id: 'rx', name: 'network received /s', source: 'node_exporter', data: wave(4, 30, 6, 0.8) },
  { id: 'redis', name: 'redis commands /s', source: 'redis_exporter', data: wave(5, 30, 9100, 500) },
]
const CPU = wave(6, 30, 42, 6).map((v, i) => v + spike(i) * 44)

function DragToFind() {
  const [sel, setSel] = useState<[number, number] | null>([19, 23])
  return (
    <div className="flex w-full flex-col gap-4">
      <TimeSeriesChart title="CPU" description="Drag across a spike" unit="%" labels={MINUTES} series={[{ id: 'cpu', name: 'busy', data: CPU }]} height={180} mode="area" onSelect={(a, b) => setSel([a, b])} selection={sel} />
      {sel && <MetricCorrelations items={ITEMS} from={sel[0]} to={sel[1]} windowLabel={`${MINUTES[sel[0]]}–${MINUTES[sel[1]]}`} />}
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'metric-correlations',
  name: 'MetricCorrelations',
  group: 'Observability',
  description:
    '"What else changed then?" Every metric ranked by how much a selected window differs from the stretch just before it (4× as long), with the window shaded on a sparkline, before → during values and a one-hue score. Pair it with a chart in select mode.',
  covers: ['Netdata metric correlations', 'Honeycomb BubbleUp (for metrics)', 'Datadog Watchdog root cause'],
  builtFrom: ['Sparkline (highlight)', 'Meter', 'Chip'],
  props: [
    {
      component: 'MetricCorrelations',
      rows: [
        { name: 'items', type: '{ id, name, source?, data, format? }[]', description: 'Series on the same steps as the chart.' },
        { name: 'from / to', type: 'number', description: 'The selected window, point indexes (TimeSeriesChart onSelect gives them).' },
        { name: 'baseline', type: 'number', default: '4', description: 'Baseline length as a multiple of the window.' },
        { name: 'limit / threshold', type: 'number', default: '8 / 0.35', description: 'Rows shown, and the score under which a metric counts as unchanged.' },
        { name: 'windowLabel', type: 'ReactNode', description: '"14:08–14:16" in the summary sentence.' },
      ],
    },
    {
      component: 'rankChanges(items, from, to, baseline?)',
      rows: [{ name: 'returns', type: '{ …item, score, before, during, change }[]', description: 'Sorted, most changed first; score 0–1 from the shift of the mean in units of the baseline spread.' }],
    },
  ],
  a11y: ['The list is ordered; each row writes before → after and an up/down arrow with a label, and the score meter is named after the metric.'],
  demos: [
    { title: 'Drag a spike, see what moved', Demo: DragToFind },
    { title: 'Only the top 2', Demo: () => <MetricCorrelations items={ITEMS} from={19} to={23} limit={2} /> },
  ],
}
