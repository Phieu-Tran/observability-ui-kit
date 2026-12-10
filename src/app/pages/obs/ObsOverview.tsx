import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Button, Card, Link, Table } from '@heroui/react'
import { BarChart } from '../../../composites/bar-chart/component'
import { DonutChart } from '../../../composites/donut-chart/component'
import { LineChart } from '../../../composites/line-chart/component'
import { RadialGauge } from '../../../composites/radial-gauge/component'
import { CompareSelection } from '../../../domains/observability/compare-selection/component'
import { LatencyHeatmap, type HeatmapSelection } from '../../../domains/observability/latency-heatmap/component'
import { compareFor } from '../../data/infra'
import { MetricCard } from '../../../domains/observability/metric-card/component'
import { PageHeader } from '../../../blocks/page-header/component'
import { ServiceState } from '../../blocks/ObsBits'
import { TimeRangePicker, type Refresh } from '../../blocks/TimeRangePicker'
import { walk } from '../../data/seed'
import { alerts, axis, LATENCY_BUCKETS, latencyHeatmap, metric, RANGE_SPEC, services, type TimeRange } from '../../data/telemetry'
import { AppLayout } from '../../layout/AppLayout'

export function ObsOverview() {
  const navigate = useNavigate()
  const [range, setRange] = useState<TimeRange>('1h')
  const [refresh, setRefresh] = useState<Refresh>('30s')
  const [sel, setSel] = useState<HeatmapSelection | null>(null)
  const rps = metric('rps', range)
  const err = metric('errors', range)
  const p95 = metric('p95', range)
  const last = (a: number[]) => a[a.length - 1]
  const firing = alerts.filter((a) => a.state === 'firing')
  return (
    <AppLayout crumbs={[{ label: 'Observability' }, { label: 'Overview' }]}>
      <PageHeader
        pretitle="Observability"
        title="System overview"
        description={`${RANGE_SPEC[range].title} across ${services.length} services · auto refresh ${refresh}`}
        actions={<TimeRangePicker value={range} onChange={setRange} refresh={refresh} onRefreshChange={setRefresh} />}
      />

      {firing.length > 0 && (
        <Alert status="danger" className="mb-4">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>{firing.length} alerts firing</Alert.Title>
            <Alert.Description>{firing.map((a) => a.title).join(' · ')}</Alert.Description>
          </Alert.Content>
          <Button size="sm" variant="danger" onPress={() => navigate('/observability/incidents/INC-213')}>
            Open incident
          </Button>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Requests / s', value: last(rps), suffix: undefined, data: rps, trend: 6.2, slot: 0, invert: false, precision: 1, thresholds: undefined },
          { label: 'Error rate', value: last(err), suffix: '%', data: err, trend: 18, invert: true, slot: 7, thresholds: { warning: 1, critical: 2 } },
          { label: 'p95 latency', value: last(p95), suffix: 'ms', data: p95, trend: 4.1, invert: true, slot: 6, thresholds: { warning: 300, critical: 500 } },
          { label: 'Apdex', value: 0.94, data: walk(5, 20, 94, 2.5).map((v) => v / 100), trend: -1.2, slot: 2, precision: 2, thresholds: { warning: 0.9, critical: 0.8 } },
        ].map((k) => (
          <MetricCard
            key={k.label}
            label={k.label}
            value={k.value}
            unit={k.suffix}
            precision={k.precision ?? 1}
            data={k.data}
            trend={k.trend}
            invert={k.invert}
            slot={k.slot}
            thresholds={k.thresholds}
          />
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <Card.Content>
            <LineChart
              title="Latency"
              description={`${RANGE_SPEC[range].title}, ms`}
              labels={axis(range)}
              threshold={{ value: 300, label: 'SLO 300 ms' }}
              formatValue={(v) => `${Math.round(v)}`}
              series={[
                { id: 'p50', name: 'p50', data: metric('p50', range) },
                { id: 'p95', name: 'p95', data: p95 },
                { id: 'p99', name: 'p99', data: metric('p99', range) },
              ]}
            />
          </Card.Content>
        </Card>
        <Card>
          <Card.Header>
            <Card.Title>Objectives</Card.Title>
            <Card.Description>30-day SLOs</Card.Description>
          </Card.Header>
          <Card.Content className="grid grid-cols-2 gap-4">
            <RadialGauge value={99.71} label="Availability" valueLabel="99.71%" size={124} />
            <RadialGauge value={62} tone="accent" label="Error budget left" size={124} />
            <RadialGauge value={0.94} max={1} label="Apdex" valueLabel="0.94" size={124} />
            <RadialGauge value={88} invert label="Disk on node-7" size={124} />
          </Card.Content>
        </Card>
        <Card className="xl:col-span-2">
          <Card.Content>
            <BarChart
              title="Error rate by service"
              description="% of requests, current"
              orientation="horizontal"
              showValues
              formatValue={(v) => `${v.toFixed(1)}%`}
              categories={services.filter((s) => s.status !== 'outage').map((s) => s.name)}
              series={[{ id: 'err', name: 'Error rate', data: services.filter((s) => s.status !== 'outage').map((s) => s.errorRate), slot: 7 }]}
            />
          </Card.Content>
        </Card>
        <Card>
          <Card.Content>
            <DonutChart
              title="Responses"
              description="By status class, last hour"
              size={150}
              thickness={18}
              centerCaption="Requests"
              segments={[
                { id: '2xx', label: '2xx success', value: 2_418_300, slot: 2 },
                { id: '3xx', label: '3xx redirect', value: 186_400, slot: 0 },
                { id: '4xx', label: '4xx client', value: 52_900, slot: 3 },
                { id: '5xx', label: '5xx server', value: 23_700, slot: 7 },
              ]}
            />
          </Card.Content>
        </Card>
      </div>

      <Card className="mt-4">
        <Card.Content>
          <LatencyHeatmap
            title="checkout latency distribution"
            description={`${RANGE_SPEC[range].title}, requests per interval · the slow tail grows after the 2.14 deploy`}
            columns={axis(range)}
            buckets={LATENCY_BUCKETS}
            counts={latencyHeatmap(range)}
            labelEvery={Math.max(1, Math.round(axis(range).length / 8))}
            selection={sel}
            onSelectionChange={setSel}
          />
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted">{sel ? 'Compared with every other request in the window:' : 'Drag a box over the slow cells to see what those requests have in common.'}</span>
            <Button size="sm" variant="secondary" onPress={() => setSel({ from: Math.floor(axis(range).length * 0.6), to: axis(range).length - 1, minBucket: LATENCY_BUCKETS.length - 3, maxBucket: LATENCY_BUCKETS.length - 1 })}>
              Select the slow tail
            </Button>
            {sel && (
              <Button size="sm" variant="ghost" onPress={() => setSel(null)}>
                Clear selection
              </Button>
            )}
          </div>
          {sel && (
            <CompareSelection
              className="mt-4"
              dimensions={compareFor(sel, axis(range).length, LATENCY_BUCKETS.length, 48_000)}
              maxValues={4}
              onFilter={(k, v) => navigate(`/observability/traces?q=${encodeURIComponent(`${k}:${v}`)}`)}
            />
          )}
        </Card.Content>
      </Card>

      <Card className="mt-4">
        <Card.Header className="flex-row items-center justify-between">
          <div>
            <Card.Title>Services</Card.Title>
            <Card.Description>Select a service to open its logs</Card.Description>
          </div>
          <Link href="/status" className="text-sm">
            Public status page
          </Link>
        </Card.Header>
        <Card.Content>
          <Table variant="secondary">
            <Table.ScrollContainer>
              <Table.Content aria-label="Services" className="min-w-[760px]" onRowAction={(k) => navigate(`/observability/logs?service=${k}`)}>
                <Table.Header>
                  <Table.Column isRowHeader>Service</Table.Column>
                  <Table.Column>Status</Table.Column>
                  <Table.Column>Owner</Table.Column>
                  <Table.Column>Version</Table.Column>
                  <Table.Column className="text-end">Req/s</Table.Column>
                  <Table.Column className="text-end">p95</Table.Column>
                  <Table.Column className="text-end">Errors</Table.Column>
                  <Table.Column className="text-end">Uptime 90d</Table.Column>
                </Table.Header>
                <Table.Body>
                  {services.map((s) => (
                    <Table.Row key={s.id} id={s.id}>
                      <Table.Cell className="font-medium">{s.name}</Table.Cell>
                      <Table.Cell>
                        <ServiceState status={s.status} />
                      </Table.Cell>
                      <Table.Cell>{s.owner}</Table.Cell>
                      <Table.Cell className="font-mono text-xs">{s.version}</Table.Cell>
                      <Table.Cell className="text-end tabular-nums">{s.rps.toLocaleString()}</Table.Cell>
                      <Table.Cell className="text-end tabular-nums">{s.p95 ? `${s.p95} ms` : '—'}</Table.Cell>
                      <Table.Cell className={`text-end tabular-nums ${s.errorRate > 2 ? 'text-danger' : ''}`}>{s.errorRate}%</Table.Cell>
                      <Table.Cell className="text-end tabular-nums">{s.uptime}%</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
        </Card.Content>
      </Card>
    </AppLayout>
  )
}
