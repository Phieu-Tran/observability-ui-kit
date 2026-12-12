import { useState } from 'react'
import { Card, Chip, Meter, Table } from '@heroui/react'
import { BarChart } from '../../../composites/bar-chart/component'
import { DonutChart } from '../../../composites/donut-chart/component'
import { FunnelChart } from '../../../composites/funnel-chart/component'
import { ScatterChart } from '../../../composites/scatter-chart/component'
import { LineChart } from '../../../composites/line-chart/component'
import { Signal } from '../../../composites/signal/component'
import { ChartCard } from '../../../blocks/chart-card/component'
import { PageHeader } from '../../../blocks/page-header/component'
import { StatsRow } from '../../../blocks/stats-row/component'
import { APP_TODAY } from '../../blocks/TimeRangePicker'
import { daily, rng } from '../../data/seed'
import { AppLayout } from '../../layout/AppLayout'

const DAYS = Array.from({ length: 30 }, (_, i) => APP_TODAY.subtract({ days: 29 - i }))
const label = (d: (typeof DAYS)[number]) => `${d.day}/${d.month}`
const k = (v: number) => (v >= 1000 ? `${Number((v / 1000).toFixed(1))}k` : `${Math.round(v)}`)

const METRICS = {
  visitors: { label: 'Visitors', current: daily(71, 30, 5200, { growth: 0.22 }), previous: daily(72, 30, 4700, { growth: 0.08 }) },
  pageviews: { label: 'Page views', current: daily(73, 30, 18400, { growth: 0.18 }), previous: daily(74, 30, 16900, { growth: 0.05 }) },
  signups: { label: 'Sign-ups', current: daily(75, 30, 128, { growth: 0.3, noise: 0.15 }), previous: daily(76, 30, 104, { growth: 0.1, noise: 0.15 }) },
}
type MetricKey = keyof typeof METRICS
const sum = (a: number[]) => a.reduce((x, v) => x + v, 0)
const change = (m: MetricKey) => ((sum(METRICS[m].current) - sum(METRICS[m].previous)) / sum(METRICS[m].previous)) * 100

const PAGES = [
  ['/', 'Home', 48210, 38],
  ['/pricing', 'Pricing', 21980, 44],
  ['/docs/getting-started', 'Getting started', 17430, 27],
  ['/blog/heroui-v3', 'Blog: HeroUI v3', 12905, 61],
  ['/changelog', 'Changelog', 8840, 33],
  ['/sign-up', 'Sign up', 7120, 19],
] as const

const COUNTRIES = [
  ['VN', 'Vietnam', 31],
  ['US', 'United States', 22],
  ['JP', 'Japan', 14],
  ['DE', 'Germany', 9],
  ['IN', 'India', 8],
  ['GB', 'United Kingdom', 6],
] as const

/** Web analytics: traffic vs previous period, funnel, sources, devices, top pages and countries. */
export function AnalyticsDashboard() {
  const [metric, setMetric] = useState<MetricKey>('visitors')
  const r = rng(77)
  const live = 128 + Math.round(r() * 20)
  const m = METRICS[metric]
  return (
    <AppLayout crumbs={[{ label: 'Dashboards' }, { label: 'Analytics' }]}>
      <PageHeader pretitle="Dashboards" title="Analytics" description="acme.io · last 30 days vs the 30 days before" />
      <StatsRow
        items={(Object.keys(METRICS) as MetricKey[]).map((key) => ({ id: key, label: METRICS[key].label, value: sum(METRICS[key].current), format: { notation: 'compact', maximumFractionDigits: 1 }, trend: change(key), caption: 'vs previous 30 days' }))}
        trailing={
        <Card>
          <Card.Content className="flex flex-col gap-2">
            <span className="text-sm text-muted">Right now</span>
            <span className="flex items-center gap-3">
              <span className="text-2xl font-semibold tabular-nums">{live}</span>
              <Signal value={3} label="Live traffic" size="sm" />
            </span>
            <span className="text-xs text-muted">visitors on the site in the last 5 minutes</span>
          </Card.Content>
        </Card>
        }
      />

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title="Traffic"
          description="The dashed line is the previous 30 days"
          metrics={{ options: (Object.keys(METRICS) as MetricKey[]).map((key) => ({ id: key, label: METRICS[key].label })), value: metric, onChange: (k) => setMetric(k as MetricKey) }}
        >
            <LineChart
              title={m.label}
              area
              height={280}
              labels={DAYS.map(label)}
              formatValue={k}
              series={[
                { id: 'current', name: 'Last 30 days', data: m.current, slot: 0 },
                { id: 'previous', name: 'Previous 30 days', data: m.previous, slot: 6, dashed: true },
              ]}
            />
        </ChartCard>
        <Card>
          <Card.Content>
            <BarChart
              title="Sign-up funnel"
              description="Visitors who reached each step"
              orientation="horizontal"
              showValues
              formatValue={k}
              categories={['Visited', 'Viewed pricing', 'Started sign-up', 'Verified email', 'Created a project']}
              series={[{ id: 'funnel', name: 'Visitors', data: [156000, 41800, 6400, 4120, 3290], slot: 0 }]}
            />
            <p className="mt-2 text-xs text-muted">Visit to project: 2.1% · biggest drop after pricing (−85%)</p>
          </Card.Content>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card>
          <Card.Content>
            <BarChart
              title="Sources"
              description="Visitors by channel"
              orientation="horizontal"
              showValues
              formatValue={k}
              categories={['Organic search', 'Direct', 'Referral', 'Social', 'Email', 'Paid']}
              series={[{ id: 'src', name: 'Visitors', data: [62400, 41300, 21800, 14200, 9300, 7000], slot: 2 }]}
            />
          </Card.Content>
        </Card>
        <Card>
          <Card.Content>
            <DonutChart
              title="Devices"
              description="Share of sessions"
              size={150}
              thickness={18}
              segments={[
                { id: 'desktop', label: 'Desktop', value: 90_480 },
                { id: 'mobile', label: 'Mobile', value: 56_160 },
                { id: 'tablet', label: 'Tablet', value: 9_360 },
              ]}
              formatValue={k}
              centerCaption="Sessions"
            />
          </Card.Content>
        </Card>
        <Card>
          <Card.Header>
            <Card.Title>Countries</Card.Title>
            <Card.Description>Share of visitors</Card.Description>
          </Card.Header>
          <Card.Content className="flex flex-col gap-3">
            {COUNTRIES.map(([code, name, pct]) => (
              <Meter key={code} value={pct} aria-label={`${name}: ${pct}%`} size="sm">
                <div className="flex w-full items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <Chip size="sm" variant="soft" className="w-9 justify-center font-mono">
                      {code}
                    </Chip>
                    {name}
                  </span>
                  <Meter.Output className="text-sm tabular-nums" />
                </div>
                <Meter.Track>
                  <Meter.Fill />
                </Meter.Track>
              </Meter>
            ))}
          </Card.Content>
        </Card>
      </div>

      <Card className="mt-4">
        <Card.Header>
          <Card.Title>Top pages</Card.Title>
          <Card.Description>Views and bounce rate</Card.Description>
        </Card.Header>
        <Card.Content>
          <Table variant="secondary">
            <Table.ScrollContainer>
              <Table.Content aria-label="Top pages" className="min-w-[560px]">
                <Table.Header>
                  <Table.Column isRowHeader>Page</Table.Column>
                  <Table.Column className="text-end">Views</Table.Column>
                  <Table.Column>Share</Table.Column>
                  <Table.Column className="text-end">Bounce</Table.Column>
                </Table.Header>
                <Table.Body>
                  {PAGES.map(([path, title, views, bounce]) => (
                    <Table.Row key={path} id={path}>
                      <Table.Cell>
                        <span className="flex flex-col">
                          <span className="text-sm font-medium">{title}</span>
                          <span className="font-mono text-xs text-muted">{path}</span>
                        </span>
                      </Table.Cell>
                      <Table.Cell className="text-end tabular-nums">{views.toLocaleString('en-US')}</Table.Cell>
                      <Table.Cell className="w-56">
                        <Meter value={(views / PAGES[0][2]) * 100} aria-label={`${title} share of top page views`} size="sm">
                          <Meter.Track>
                            <Meter.Fill />
                          </Meter.Track>
                        </Meter>
                      </Table.Cell>
                      <Table.Cell className={`text-end tabular-nums ${bounce > 50 ? 'text-warning' : ''}`}>{bounce}%</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
        </Card.Content>
      </Card>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card>
          <Card.Content>
            <FunnelChart
              title="Sign-up funnel"
              description="Last 30 days, visitors who reached each step"
              stages={[
                { id: 'visit', label: 'Visited the site', value: 128_400 },
                { id: 'pricing', label: 'Saw pricing', value: 21_980 },
                { id: 'signup', label: 'Started sign-up', value: 7_120 },
                { id: 'verified', label: 'Verified email', value: 5_310 },
                { id: 'active', label: 'Sent first data', value: 2_240 },
              ]}
            />
          </Card.Content>
        </Card>
        <Card>
          <Card.Content>
            <ScatterChart
              title="Views and bounce rate"
              description="Each dot is a page; the line is the site average"
              xLabel="Views"
              yLabel="Bounce rate"
              formatY={(v) => `${v}%`}
              referenceY={{ value: 37, label: 'Average 37%' }}
              series={[{ id: 'pages', name: 'Pages', points: PAGES.map(([path, title, views, bounce]) => ({ x: views, y: bounce, label: `${title} (${path})` })) }]}
            />
          </Card.Content>
        </Card>
      </div>
    </AppLayout>
  )
}
