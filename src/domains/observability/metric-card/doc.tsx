import type { CompositeDoc } from '../../../composites/types'
import { wave } from '../_demo'
import { MetricCard } from './component'

export const doc: CompositeDoc = {
  slug: 'metric-card',
  name: 'MetricCard',
  group: 'Observability',
  description: 'A KPI card for one metric: value with unit, change vs last period, a status from warning and critical thresholds (ring + dot), a sparkline, and a link to explore it.',
  covers: ['Datadog query value widget', 'Grafana stat panel', 'Tabler card with chart'],
  builtFrom: ['Card', 'Link', 'Sparkline', 'Trending', 'StatusDot'],
  props: [
    {
      component: 'MetricCard',
      rows: [
        { name: 'label / value / unit / precision', type: 'string / number / string / number', default: 'precision 1', description: 'What and how much.' },
        { name: 'data', type: 'number[]', description: 'Sparkline values.' },
        { name: 'trend / invert', type: 'number / boolean', description: 'Percent change; invert when lower is better.' },
        { name: 'thresholds', type: '{ warning, critical }', description: 'Status levels (respecting invert).' },
        { name: 'href / footer', type: 'string / ReactNode', description: 'Explore link and a footer note.' },
      ],
    },
  ],
  a11y: ['The status dot has a text label (Healthy, Warning, Critical); colour is never alone.'],
  demos: [
    {
      title: 'Three states',
      Demo: () => (
        <div className="grid w-full gap-4 md:grid-cols-3">
          <MetricCard label="Requests / s" value={754.2} data={wave(1, 24, 740, 40)} trend={6.2} href="/observability/metrics" />
          <MetricCard label="p95 latency" value={312} unit="ms" precision={0} invert thresholds={{ warning: 300, critical: 500 }} data={wave(2, 24, 300, 30)} trend={4.1} slot={6} footer="SLO 300 ms" />
          <MetricCard label="Error rate" value={2.4} unit="%" invert thresholds={{ warning: 1, critical: 2 }} data={wave(3, 24, 2, 0.6)} trend={18} />
        </div>
      ),
    },
    {
      title: 'Higher is better',
      Demo: () => <MetricCard label="Apdex" value={0.94} precision={2} thresholds={{ warning: 0.9, critical: 0.8 }} data={wave(4, 24, 0.94, 0.02)} trend={-1.2} slot={2} />,
    },
  ],
}
