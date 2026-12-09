import type { CompositeDoc } from '../../../composites/types'
import { BUCKETS, heatmap, MINUTES } from '../_demo'
import { LatencyHeatmap } from './component'

export const doc: CompositeDoc = {
  slug: 'latency-heatmap',
  name: 'LatencyHeatmap',
  group: 'Observability',
  description: 'Request latency over time as a heatmap: columns are time, rows are latency buckets (slow at the top), colour is how many requests landed there. Shows bimodal latency and tail growth that a p95 line hides.',
  covers: ['Honeycomb heatmap', 'Grafana heatmap panel', 'Datadog distribution'],
  builtFrom: ['ChartFrame (table view)', 'single-hue sequential scale from --chart-1'],
  props: [
    {
      component: 'LatencyHeatmap',
      rows: [
        { name: 'columns / buckets', type: 'string[]', description: 'Time labels; bucket labels fastest first.' },
        { name: 'counts', type: 'number[][]', description: 'counts[column][bucket].' },
        { name: 'title / description', type: 'ReactNode', description: 'Caption.' },
        { name: 'cellHeight / labelEvery', type: 'number', default: '18 / 4', description: 'Density.' },
        { name: 'formatCount', type: '(n) => string', description: 'Tooltip and legend format.' },
      ],
    },
  ],
  a11y: ['One role="img" summary with the total and the share of slow requests; the table view lists every cell.', 'Colour is one hue from light to dark (colour-vision safe); hover shows exact counts.'],
  demos: [
    { title: 'Healthy', Demo: () => <LatencyHeatmap title="checkout latency" description="Last hour, requests per 2 min" columns={MINUTES} buckets={BUCKETS} counts={heatmap(30, 3)} /> },
    { title: 'Tail grows after a deploy', Demo: () => <LatencyHeatmap title="checkout latency" description="Deploy at 13:40" columns={MINUTES} buckets={BUCKETS} counts={heatmap(30, 5, 20)} /> },
  ],
}
