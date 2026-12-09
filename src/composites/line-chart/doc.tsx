import { HOURS, MONTHS, series } from '../_demo/data'
import type { CompositeDoc } from '../types'
import { LineChart } from './component'

export const doc: CompositeDoc = {
  slug: 'line-chart',
  name: 'LineChart / AreaChart',
  group: 'Charts',
  description: 'Time series on Recharts: smooth monotone lines or gradient areas (stacked or not), dashed comparison series, recessive dashed grid, HeroUI tooltip card, toggleable legend, threshold line and a table view.',
  covers: ['Tabler chart (line, area)', 'Tabler charts-advanced'],
  builtFrom: ['Recharts (as in HeroUI Pro)', 'ChartLegend', 'Table (data view)', 'Button', 'chart palette tokens'],
  props: [
    {
      component: 'LineChart',
      rows: [
        { name: 'series', type: '{ id, name, data, slot? }[]', description: 'One line per series; slot fixes its color across filters.' },
        { name: 'labels', type: 'string[]', description: 'X labels, one per point.' },
        { name: 'title / description', type: 'ReactNode', description: 'Caption above the chart.' },
        { name: 'area', type: 'boolean', default: 'false', description: 'Gradient fill under lines.' },
        { name: 'stacked', type: 'boolean', default: 'false', description: 'Stack areas that are parts of one total; the tooltip adds a Total row.' },
        { name: 'series[].dashed', type: 'boolean', default: 'false', description: 'Comparison series (previous period): dashed line, no fill.' },
        { name: 'curve', type: '"smooth" | "linear"', default: '"smooth"', description: 'Monotone curve that never overshoots the data, or straight segments.' },
        { name: 'threshold', type: '{ value, label }', description: 'Dashed reference line (SLO, budget).' },
        { name: 'height', type: 'number', default: '260', description: 'Height in px; width follows the container.' },
        { name: 'formatValue', type: '(v) => string', description: 'Axis and tooltip format.' },
        { name: 'zeroBaseline', type: 'boolean', default: 'true', description: 'Start the axis at 0.' },
        { name: 'toggleable', type: 'boolean', default: 'true', description: 'Legend hides/shows series (at least one stays).' },
      ],
    },
  ],
  a11y: [
    'Every chart has a data-table toggle (icon button, aria-pressed).',
    'Identity never relies on color alone: legend + direct labels; palette validated for color-vision deficiency.',
    'The plot is wrapped in role="img" named with the title and series; tooltips repeat values as text.',
  ],
  demos: [
    {
      title: 'Multi-series with threshold',
      Demo: () => (
        <LineChart
          title="Latency"
          description="Last 24 hours, ms"
          labels={HOURS}
          threshold={{ value: 300, label: 'SLO 300 ms' }}
          formatValue={(v) => `${Math.round(v)}`}
          series={[
            { id: 'p50', name: 'p50', data: series(21, 24, 90, 15) },
            { id: 'p95', name: 'p95', data: series(22, 24, 220, 40) },
            { id: 'p99', name: 'p99', data: series(23, 24, 340, 60) },
          ]}
        />
      ),
    },
    {
      title: 'Area',
      Demo: () => (
        <LineChart
          title="Revenue"
          area
          labels={MONTHS}
          formatValue={(v) => `$${Math.round(v / 1000)}k`}
          series={[
            { id: 'online', name: 'Online', data: series(5, 12, 42000, 9000) },
            { id: 'retail', name: 'Retail', data: series(9, 12, 26000, 7000) },
          ]}
        />
      ),
    },
    { title: 'Single series (no legend)', Demo: () => <LineChart title="Active users" labels={MONTHS} series={[{ id: 'u', name: 'Users', data: series(11, 12, 1200, 300) }]} height={200} /> },
  ],
}
