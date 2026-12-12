import type { CompositeDoc } from '../../../composites/types'
import { wave } from '../_demo'
import { MetricCard } from './component'

export const doc: CompositeDoc = {
  slug: 'metric-card',
  name: 'MetricCard',
  group: 'Observability',
  description: 'A KPI card for one metric: value with unit, change vs last period, a status (passed in, or from warning and critical thresholds) as ring + dot, a sparkline, and a link to explore it. A missing value shows "—" and "No data", never a status.',
  covers: ['Datadog query value widget', 'Grafana stat panel', 'Tabler card with chart'],
  builtFrom: ['Card', 'Link', 'Sparkline', 'Trending', 'StatusDot'],
  props: [
    {
      component: 'MetricCard',
      rows: [
        { name: 'label / value / unit / precision', type: 'string / number | null / string / number', default: 'precision 1', description: 'What and how much. null or undefined: no data yet ("—").' },
        { name: 'status', type: '"ok" | "warning" | "critical" | "unknown"', description: 'The status decided elsewhere (alert rules, SLO service). When given, the card shows it as is and never derives one from thresholds.' },
        { name: 'statusLabel', type: 'string', description: 'Words for the dot instead of Healthy / Warning / Critical / No data ("Firing").' },
        { name: 'data', type: '(number | null)[]', description: 'Sparkline values; null gaps are skipped.' },
        { name: 'trend / invert', type: 'number / boolean', description: 'Percent change; invert when lower is better.' },
        { name: 'thresholds', type: '{ warning, critical }', description: 'Without status: the card derives one (respecting invert), as before. With status: only printed as the limits under the value.' },
        { name: 'href / footer', type: 'string / ReactNode', description: 'Explore link and a footer note.' },
      ],
    },
  ],
  a11y: ['The status dot has a text label (Healthy, Warning, Critical, No data); colour is never alone.', 'A missing value reads "No data", not a dash.'],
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
      title: 'Status from outside, and no data',
      description: 'Your alert rules already decided: the card shows their status and prints the limits; it never decides on its own. The last query returned nothing.',
      Demo: () => (
        <div className="grid w-full gap-4 md:grid-cols-3">
          <MetricCard label="Disk free" value={8.4} unit="%" status="critical" statusLabel="Firing" thresholds={{ warning: 20, critical: 10 }} data={wave(5, 24, 12, 2)} trend={-14} />
          <MetricCard label="Queue depth" value={1840} precision={0} status="ok" data={wave(6, 24, 1800, 200)} slot={3} />
          <MetricCard label="p99 latency" value={null} unit="ms" status="unknown" data={[310, 320, null, null]} footer="Exporter down since 10:42" />
        </div>
      ),
    },
    {
      title: 'Higher is better',
      Demo: () => <MetricCard label="Apdex" value={0.94} precision={2} thresholds={{ warning: 0.9, critical: 0.8 }} data={wave(4, 24, 0.94, 0.02)} trend={-1.2} slot={2} />,
    },
  ],
}
