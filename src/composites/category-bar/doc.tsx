import type { CompositeDoc } from '../types'
import { CategoryBar } from './component'

export const doc: CompositeDoc = {
  slug: 'category-bar',
  name: 'CategoryBar',
  group: 'Charts',
  description: 'Parts of one total as a single stacked bar with a legend: pod phases, traffic by team, storage by type. Status parts use semantic tones, categories use the chart palette.',
  covers: ['Tremor CategoryBar', 'Tabler progress (stacked)', 'Grafana bar gauge (stacked)'],
  builtFrom: ['ChartLegend', 'chart palette tokens'],
  props: [
    {
      component: 'CategoryBar',
      rows: [
        { name: 'segments', type: '{ id, label, value, tone?, slot? }[]', description: 'In display order. `tone` for status parts, `slot` (0–7) for fixed category colours.' },
        { name: 'aria-label', type: 'string', description: 'Names the total; each part and its share are added to the accessible text.' },
        { name: 'show', type: '"percent" | "value" | "both" | "none"', default: '"percent"', description: 'What the legend shows after each label.' },
        { name: 'legend', type: '"horizontal" | "vertical" | false', default: '"horizontal"', description: 'Legend layout or none.' },
        { name: 'size', type: '"sm" | "md" | "lg"', default: '"md"', description: 'Bar height.' },
      ],
    },
  ],
  a11y: ['The bar is one image whose name reads every part with its value and share; the legend repeats it as text, so colour is never the only cue.'],
  demos: [
    {
      title: 'Status parts (pod phases)',
      description: 'The kit\'s status colours: normal in the accent, problems in warning / danger, finished work grey.',
      Demo: () => (
        <CategoryBar
          aria-label="Pods by phase"
          show="both"
          segments={[
            { id: 'running', label: 'Running', value: 182, tone: 'accent' },
            { id: 'pending', label: 'Pending', value: 6, tone: 'warning' },
            { id: 'failed', label: 'Failed', value: 3, tone: 'danger' },
            { id: 'succeeded', label: 'Succeeded', value: 14, tone: 'neutral' },
          ]}
        />
      ),
    },
    {
      title: 'Categories, vertical legend',
      Demo: () => (
        <CategoryBar
          className="max-w-xs"
          aria-label="Requests by team"
          legend="vertical"
          size="lg"
          segments={[
            { id: 'platform', label: 'Platform', value: 3130 },
            { id: 'payments', label: 'Payments', value: 420 },
            { id: 'growth', label: 'Growth', value: 610 },
            { id: 'data', label: 'Data', value: 280 },
          ]}
        />
      ),
    },
    {
      title: 'Small, no legend',
      Demo: () => (
        <CategoryBar
          className="max-w-48"
          aria-label="Disk on node-7"
          size="sm"
          legend={false}
          segments={[
            { id: 'used', label: 'Used', value: 88, tone: 'danger' },
            { id: 'free', label: 'Free', value: 12, tone: 'neutral' },
          ]}
        />
      ),
    },
  ],
}
