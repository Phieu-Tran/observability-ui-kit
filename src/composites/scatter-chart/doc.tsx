import type { CompositeDoc } from '../types'
import { ScatterChart } from './component'

const SERVICES = [
  ['api-gateway', 1820, 48, 12],
  ['checkout', 420, 212, 7],
  ['search', 960, 96, 9],
  ['auth', 1300, 31, 4],
  ['payments', 210, 380, 6],
  ['images', 640, 140, 10],
  ['notifications', 150, 64, 3],
  ['inventory', 380, 120, 5],
] as const

const PRODUCTS = Array.from({ length: 24 }, (_, i) => ({ x: 20 + ((i * 37) % 180), y: Math.round((3.2 + ((i * 7) % 18) / 10) * 10) / 10, label: `Product ${i + 1}` }))

export const doc: CompositeDoc = {
  slug: 'scatter-chart',
  name: 'ScatterChart',
  group: 'Charts',
  description: 'Two measures per item, one dot each, to spot outliers and trade-offs: latency against traffic, price against rating. Bubble size for a third measure, reference lines for averages or targets, a tooltip with every value and a table view.',
  covers: ['Recharts ScatterChart', 'AntD Charts Scatter', 'Mantine ScatterChart / BubbleChart', 'HeroUI Pro charts'],
  builtFrom: ['recharts', 'ChartLegend', 'chart frame (table view)'],
  props: [
    {
      component: 'ScatterChart',
      rows: [
        { name: 'series', type: '{ id, name, points: { x, y, z?, label? }[], slot?, color? }[]', description: 'One colour per series; label names a point.' },
        { name: 'xLabel / yLabel / zLabel', type: 'string', description: 'Axis names, used in the tooltip and table.' },
        { name: 'formatX / formatY / formatZ', type: '(v) => string', description: 'Number formats.' },
        { name: 'bubble', type: 'boolean', default: 'false', description: 'Size points by z.' },
        { name: 'referenceX / referenceY', type: '{ value, label }', description: 'Dashed lines that split the plot.' },
        { name: 'height / title / description / actions', type: '…', default: '300', description: 'Frame like the other charts.' },
      ],
    },
  ],
  a11y: ['The plot is one image with a summary; every point is in the table view (button in the header).', 'Series colours come from fixed palette slots; the tooltip names each value.'],
  demos: [
    {
      title: 'Services: traffic against latency',
      description: 'Bubble size is the number of instances; the dashed line is the latency target.',
      Demo: () => (
        <ScatterChart
          title="Traffic and latency by service"
          xLabel="Requests / s"
          yLabel="p95 latency"
          zLabel="Instances"
          formatY={(v) => `${v} ms`}
          bubble
          referenceY={{ value: 200, label: 'Target 200 ms' }}
          series={[{ id: 's', name: 'Services', points: SERVICES.map(([label, x, y, z]) => ({ label, x, y, z })) }]}
        />
      ),
    },
    {
      title: 'Two groups',
      Demo: () => (
        <ScatterChart
          title="Price and rating"
          xLabel="Price"
          yLabel="Rating"
          formatX={(v) => `$${v}`}
          series={[
            { id: 'a', name: 'In stock', points: PRODUCTS.slice(0, 14) },
            { id: 'b', name: 'Pre-order', points: PRODUCTS.slice(14) },
          ]}
        />
      ),
    },
  ],
}
