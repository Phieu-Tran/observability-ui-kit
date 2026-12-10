import { useState } from 'react'
import type { CompositeDoc } from '../../../composites/types'
import { MetricPicker, type MetricInfo } from './component'

const METRICS: MetricInfo[] = [
  { name: 'http_server_requests_total', type: 'counter', unit: 'requests', help: 'HTTP requests by route and status', series: 18400, labels: [{ name: 'http_route', values: 412 }, { name: 'pod', values: 63 }] },
  { name: 'http_server_duration_seconds', type: 'histogram', unit: 's', help: 'Request latency', series: 52300, labels: [{ name: 'le', values: 14 }, { name: 'http_route', values: 412 }] },
  { name: 'process_resident_memory_bytes', type: 'gauge', unit: 'bytes', help: 'Resident memory', series: 63 },
  { name: 'kafka_consumer_lag', type: 'gauge', unit: 'messages', help: 'Messages behind the latest offset', series: 840, labels: [{ name: 'partition', values: 48 }] },
]

function Demo() {
  const [v, setV] = useState<string | null>('http_server_duration_seconds')
  return <MetricPicker metrics={METRICS} value={v} onChange={setV} className="max-w-lg" />
}

export const doc: CompositeDoc = {
  slug: 'metric-picker',
  name: 'MetricPicker',
  group: 'Observability',
  description: 'Find a metric by name or description and see what it is before you query it: type, unit, help, how many series it has (flagged when high) and which labels drive that.',
  covers: ['Prometheus 3 metrics explorer', 'Grafana metric browser', 'Datadog metric summary'],
  builtFrom: ['SearchField', 'ListBox', 'Chip'],
  props: [
    {
      component: 'MetricPicker',
      rows: [
        { name: 'metrics', type: '{ name, type, unit?, help?, series, labels? }[]', description: 'labels: { name, values } sorted by values.' },
        { name: 'value / onChange', type: 'string | null / (name) => void', description: 'Selected metric.' },
        { name: 'highCardinality', type: 'number', default: '10 000', description: 'Series above this get a warning colour and a "high cardinality" note.' },
      ],
    },
  ],
  a11y: ['A ListBox: arrow keys move, each option is named with its type and series count. High cardinality is also written, not only coloured.'],
  demos: [
    { title: 'Pick a metric', Demo },
    { title: 'Short list', Demo: () => <MetricPicker metrics={METRICS.slice(2)} onChange={() => {}} className="max-w-lg" maxHeight={200} /> },
  ],
}
