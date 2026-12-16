import { useState } from 'react'
import { DashboardBoard, type BoardTab } from '../../../blocks/dashboard-board/component'
import { PageHeader } from '../../../blocks/page-header/component'
import { CategoryBar } from '../../../composites/category-bar/component'
import { KpiGroup } from '../../../composites/kpi-group/component'
import { Honeycomb } from '../../../domains/observability/honeycomb/component'
import { LatencyHeatmap } from '../../../domains/observability/latency-heatmap/component'
import { ServiceHealthList } from '../../../domains/observability/service-health-list/component'
import { TimeSeriesChart } from '../../../domains/observability/time-series-chart/component'
import { TimeRangePicker, type Refresh } from '../../blocks/TimeRangePicker'
import { HOST_DETAIL, infraHosts, pods } from '../../data/infra'
import { axis, LATENCY_BUCKETS, latencyHeatmap, metric, serviceMetric, services, type TimeRange } from '../../data/telemetry'
import { AppLayout } from '../../layout/AppLayout'

/** A saved dashboard in the Grafana 12 style: tabs, collapsible rows, an outline, hidden empty panels and a TV mode. */
export function DashboardBuilder() {
  const [range, setRange] = useState<TimeRange>('6h')
  const [refresh, setRefresh] = useState<Refresh>('1m')
  const [kafkaFailed, setKafkaFailed] = useState(true)
  const labels = axis(range)
  const svc = (k: 'rps' | 'errors' | 'p95') => services.slice(0, 4).map((s, i) => ({ id: s.id, name: s.name, slot: i, data: serviceMetric(s.id, k, range) }))
  // Totals for the KPI strip: the latest point of each series, and the change against the first point of the range.
  const sum = (k: 'rps' | 'errors') => services.slice(0, 4).map((s) => serviceMetric(s.id, k, range))
  const last = (l: number[]) => l[l.length - 1] ?? 0
  const change = (l: number[]) => (l[0] ? ((last(l) - l[0]) / l[0]) * 100 : 0)
  const rps = sum('rps').reduce((acc, l) => acc.map((v, i) => v + (l[i] ?? 0)), Array<number>(labels.length).fill(0))
  const errors = sum('errors').map((l) => last(l))
  const p95 = metric('p95', range)
  const cpu = metric('cpu', range)
  const errAvg = errors.reduce((a, b) => a + b, 0) / (errors.length || 1)
  const tabs: BoardTab[] = [
    {
      id: 'overview',
      label: 'Overview',
      rows: [
        {
          id: 'summary',
          title: 'Summary',
          panels: [
            {
              id: 'kpis',
              title: 'Now',
              description: `Latest value and change over the last ${range}`,
              span: 12,
              flush: true,
              content: (
                <KpiGroup
                  aria-label="Production now"
                  variant="secondary"
                  items={[
                    { id: 'rps', label: 'Requests', value: Math.round(last(rps)), suffix: 'req/s', trend: change(rps), data: rps.slice(-24), slot: 0 },
                    { id: 'err', label: 'Error rate', value: errAvg / 100, format: { style: 'percent', minimumFractionDigits: 2 }, tone: errAvg >= 1 ? 'danger' : 'default', caption: 'SLO 1%' },
                    { id: 'p95', label: 'Latency p95', value: Math.round(last(p95)), suffix: 'ms', trend: change(p95), invertTrend: true, data: p95.slice(-24), slot: 1 },
                    { id: 'cpu', label: 'CPU', value: last(cpu) / 100, format: { style: 'percent' }, tone: last(cpu) >= 85 ? 'warning' : 'default', data: cpu.slice(-24), slot: 3 },
                  ]}
                />
              ),
            },
          ],
        },
        {
          id: 'golden',
          title: 'Golden signals',
          panels: [
            { id: 'traffic', title: 'Traffic', description: 'Requests per second, by service', span: 6, content: <TimeSeriesChart labels={labels} series={svc('rps')} unit="req/s" height={200} /> },
            { id: 'errors', title: 'Errors', span: 6, content: <TimeSeriesChart labels={labels} series={svc('errors')} unit="%" height={200} thresholds={[{ value: 1, label: 'SLO 1%', level: 'warning' }]} /> },
            { id: 'latency', title: 'Latency p95', span: 8, content: <TimeSeriesChart labels={labels} series={[{ id: 'p95', name: 'p95', data: metric('p95', range) }]} unit="ms" mode="area" height={200} /> },
            { id: 'saturation', title: 'Saturation (CPU)', span: 4, content: <TimeSeriesChart labels={labels} series={[{ id: 'cpu', name: 'cpu', data: metric('cpu', range), slot: 3 }]} unit="%" height={200} /> },
          ],
        },
        {
          id: 'services',
          title: 'Services',
          panels: [
            {
              id: 'health',
              title: 'Service health',
              span: 12,
              content: <ServiceHealthList services={services.map((s) => ({ id: s.id, name: s.name, status: s.status, uptime: s.uptime, p95: s.p95, errorRate: s.errorRate, owner: s.owner, trend: serviceMetric(s.id, 'errors', '1h').slice(-8) }))} />,
            },
          ],
        },
      ],
    },
    {
      id: 'latency',
      label: 'Latency',
      rows: [
        { id: 'dist', title: 'Distribution', panels: [{ id: 'heat', title: 'checkout latency', span: 12, content: <LatencyHeatmap columns={labels} buckets={LATENCY_BUCKETS} counts={latencyHeatmap(range)} labelEvery={Math.max(1, Math.round(labels.length / 8))} /> }] },
        {
          id: 'routes',
          title: 'By route',
          collapsed: true,
          panels: [
            { id: 'charge', title: '/charge p95', span: 6, content: <TimeSeriesChart labels={labels} series={[{ id: 'c', name: '/charge', data: serviceMetric('billing', 'p95', range), slot: 1 }]} unit="ms" height={180} /> },
            { id: 'legacy', title: '/v1/invoices p95', span: 6, empty: true, content: null },
          ],
        },
      ],
    },
    {
      id: 'infra',
      label: 'Infrastructure',
      rows: [
        {
          id: 'fleet',
          title: 'Fleet',
          panels: [
            { id: 'hosts', title: 'Hosts', span: 8, content: <Honeycomb aria-label="Hosts" items={infraHosts.map((h) => ({ id: h.id, label: h.id, status: h.status, detail: HOST_DETAIL(h) }))} size="sm" /> },
            {
              id: 'pods',
              title: 'Pods by phase',
              span: 4,
              content: (
                <CategoryBar
                  aria-label="Pods by phase"
                  legend="vertical"
                  show="value"
                  segments={[
                    { id: 'run', label: 'Running', value: pods.filter((p) => p.phase === 'Running').length, tone: 'accent' },
                    { id: 'pend', label: 'Pending', value: pods.filter((p) => p.phase === 'Pending').length, tone: 'warning' },
                    { id: 'bad', label: 'Failing', value: pods.filter((p) => p.phase === 'CrashLoopBackOff' || p.phase === 'Failed').length, tone: 'danger' },
                  ]}
                />
              ),
            },
            { id: 'gpu', title: 'GPU utilisation', span: 6, empty: true, content: null },
            // A panel whose data source failed: the Widget says so and offers Retry instead of an empty box.
            { id: 'kafka', title: 'Kafka consumer lag', description: 'kafka_exporter · prod-kafka', span: 6, status: kafkaFailed ? 'error' : 'ready', onRetry: () => setKafkaFailed(false), content: <TimeSeriesChart labels={labels} series={[{ id: 'lag', name: 'orders-consumer', data: metric('rps', range).map((v) => Math.round(v / 3)), slot: 5 }]} unit="msg" height={180} /> },
          ],
        },
      ],
    },
  ]
  return (
    <AppLayout crumbs={[{ label: 'Dashboards', to: '/' }, { label: 'Production overview' }]}>
      <PageHeader pretitle="Dashboards" title="Production overview" description="Golden signals, latency and infrastructure · tabs, rows and a TV mode for the wall screen" />
      <DashboardBoard tabs={tabs} rotateEvery={12} toolbar={<TimeRangePicker value={range} onChange={setRange} refresh={refresh} onRefreshChange={setRefresh} />} />
    </AppLayout>
  )
}
