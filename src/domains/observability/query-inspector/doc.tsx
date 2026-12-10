import { Card } from '@heroui/react'
import type { CompositeDoc } from '../../../composites/types'
import { TimeSeriesChart } from '../time-series-chart/component'
import { QueryInspector } from './component'

const labels = Array.from({ length: 12 }, (_, i) => `14:${String(i * 5).padStart(2, '0')}`)

export const doc: CompositeDoc = {
  slug: 'query-inspector',
  name: 'QueryInspector',
  group: 'Observability',
  description:
    'A small code button on a panel that shows the query behind it, with copy, and where the numbers come from (mock or Prometheus). People can check a number, paste the query into Prometheus or Graylog, and trust the panel.',
  covers: ['Grafana panel "Inspect › Query"', 'Datadog widget "Edit › JSON"', 'Netdata chart info'],
  builtFrom: ['Popover', 'Button', 'Chip', 'CodeBlock'],
  props: [
    {
      component: 'QueryInspector',
      rows: [
        { name: 'query', type: 'string', description: 'PromQL, a Graylog request, LogQL… shown as written.' },
        { name: 'help', type: 'string', description: 'One sentence on what the panel shows.' },
        { name: 'language', type: 'string', default: "'promql'", description: 'Code highlighting; use "http" for a REST request.' },
        { name: 'source', type: 'string', description: 'Where the data comes from now, e.g. "mock" or "prometheus". Shown as a chip.' },
        { name: 'label', type: 'string', default: "'Show query'", description: 'Names the icon button: "Query for Connections".' },
      ],
    },
  ],
  a11y: ['An icon button with a label that names the panel; the popover is a dialog with a heading, Escape closes it and focus returns to the button.'],
  demos: [
    {
      title: 'On a chart',
      Demo: () => (
        <TimeSeriesChart
          title="Active connections"
          labels={labels}
          height={160}
          series={[{ id: 'c', name: 'sgp-pg-01', data: [82, 84, 88, 91, 87, 86, 90, 94, 92, 89, 88, 86] }]}
          controls={<QueryInspector query='sum by (instance) (pg_stat_activity_count{instance="sgp-pg-01:9187"})' help="Connections open on the server, all states." source="mock" label="Query for Active connections" />}
        />
      ),
    },
    {
      title: 'Graylog request on a card',
      Demo: () => (
        <Card className="max-w-md">
          <Card.Content className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium">Errors from sgp-pg-02</span>
            <QueryInspector query="GET /api/search/universal/relative?query=source%3Asgp-pg-02%20AND%20level%3A%3C%3D3&range=3600" language="http" help="Graylog REST search." label="Graylog request" />
          </Card.Content>
        </Card>
      ),
    },
  ],
}
