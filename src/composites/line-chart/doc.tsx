import { HOURS, MONTHS, series } from '../_demo/data'
import type { CompositeDoc } from '../types'
import { LineChart } from './component'

export const doc: CompositeDoc = {
  slug: 'line-chart',
  name: 'LineChart / AreaChart',
  group: 'Charts',
  description: 'Time series with 2px lines, recessive grid, crosshair tooltip, direct end labels (≤ 4 series), toggleable legend, threshold line and a table view.',
  covers: ['Tabler chart (line, area)', 'Tabler charts-advanced'],
  builtFrom: ['SVG', 'ChartLegend', 'Table (data view)', 'Button', 'chart palette tokens'],
  props: [
    {
      component: 'LineChart',
      rows: [
        { name: 'series', type: '{ id, name, data, slot? }[]', description: 'One line per series; slot fixes its color across filters.' },
        { name: 'labels', type: 'string[]', description: 'X labels, one per point.' },
        { name: 'title / description', type: 'ReactNode', description: 'Caption above the chart.' },
        { name: 'area', type: 'boolean', default: 'false', description: 'Gradient fill under lines.' },
        { name: 'threshold', type: '{ value, label }', description: 'Dashed reference line (SLO, budget).' },
        { name: 'height', type: 'number', default: '240', description: 'Height in px; width follows the container.' },
        { name: 'formatValue', type: '(v) => string', description: 'Axis and tooltip format.' },
        { name: 'zeroBaseline', type: 'boolean', default: 'true', description: 'Start the axis at 0.' },
        { name: 'toggleable', type: 'boolean', default: 'true', description: 'Legend hides/shows series (at least one stays).' },
      ],
    },
  ],
  a11y: [
    'Every chart has a data-table toggle (icon button, aria-pressed).',
    'Identity never relies on color alone: legend + direct labels; palette validated for color-vision deficiency.',
    'SVG has role="img" with the series names; tooltips repeat values as text.',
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
