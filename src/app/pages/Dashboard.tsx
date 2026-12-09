import { useState } from 'react'
import { Avatar, Button, Card, Checkbox, Chip, Label, Link, ProgressBar, Table } from '@heroui/react'
import { ArrowDownToLine, Plus } from '@gravity-ui/icons'
import { Banner } from '../../composites/banner/component'
import { BarChart } from '../../composites/bar-chart/component'
import { DonutChart } from '../../composites/donut-chart/component'
import { LineChart } from '../../composites/line-chart/component'
import { Sparkline } from '../../composites/sparkline/component'
import { Statistic } from '../../composites/statistic/component'
import { StatusDot } from '../../composites/status-dot/component'
import { Timeline } from '../../composites/timeline/component'
import { PageHeader } from '../blocks/PageHeader'
import { TimeRangePicker } from '../blocks/TimeRangePicker'
import { me, users } from '../data/people'
import { money, relative, walk } from '../data/seed'
import { alerts, axis, metric, services, type TimeRange } from '../data/telemetry'
import { activity } from '../data/workspace'
import { AppLayout } from '../layout/AppLayout'

const ORDERS = users.slice(2, 8).map((u, i) => ({
  id: `#${10482 - i}`,
  customer: u,
  amount: [214, 1280, 89, 640, 45.5, 320][i],
  status: (['paid', 'paid', 'refunded', 'pending', 'paid', 'failed'] as const)[i],
  date: `${i * 17 + 4} min ago`,
}))
const ORDER_TONE = { paid: 'success', pending: 'warning', refunded: 'default', failed: 'danger' } as const

const KPIS = [
  { label: 'Revenue', value: 128430, format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } as Intl.NumberFormatOptions, trend: 8.1, data: walk(3, 20, 100, 20), slot: 0 },
  { label: 'Active users', value: 48213, format: { notation: 'compact' } as Intl.NumberFormatOptions, trend: 12.4, data: walk(5, 20, 40, 8), slot: 2 },
  { label: 'Error rate', value: 0.42, suffix: '%', trend: -8, invert: true, data: walk(7, 20, 0.5, 0.2), slot: 7 },
  { label: 'p95 latency', value: 231, suffix: 'ms', trend: 4.3, invert: true, data: walk(11, 20, 220, 30), slot: 6 },
]

const STEPS = [
  { id: 'invite', label: 'Invite your team', done: true },
  { id: 'connect', label: 'Connect a data source', done: true },
  { id: 'alert', label: 'Create your first alert rule', done: false },
  { id: 'status', label: 'Publish a status page', done: false },
]

function Onboarding() {
  const [done, setDone] = useState(new Set(STEPS.filter((s) => s.done).map((s) => s.id)))
  return (
    <Card>
      <Card.Header>
        <Card.Title>Get started</Card.Title>
        <Card.Description>
          {done.size} of {STEPS.length} steps complete
        </Card.Description>
      </Card.Header>
      <Card.Content className="flex flex-col gap-4">
        <ProgressBar aria-label="Onboarding progress" size="sm" value={done.size} maxValue={STEPS.length} color={done.size === STEPS.length ? 'success' : 'accent'}>
          <ProgressBar.Track>
            <ProgressBar.Fill />
          </ProgressBar.Track>
        </ProgressBar>
        <ul className="flex flex-col gap-2">
          {STEPS.map((s) => (
            <li key={s.id}>
              <Checkbox
                isSelected={done.has(s.id)}
                onChange={(v) =>
                  setDone((d) => {
                    const n = new Set(d)
                    if (v) n.add(s.id)
                    else n.delete(s.id)
                    return n
                  })
                }
              >
                <Checkbox.Content>
                  <Checkbox.Control>
                    <Checkbox.Indicator />
                  </Checkbox.Control>
                  <Label className={done.has(s.id) ? 'text-muted line-through' : undefined}>{s.label}</Label>
                </Checkbox.Content>
              </Checkbox>
            </li>
          ))}
        </ul>
      </Card.Content>
    </Card>
  )
}

export function Dashboard() {
  const [range, setRange] = useState<TimeRange>('24h')
  const critical = alerts.find((a) => a.severity === 'critical' && a.state === 'firing')
  const hour = 14
  return (
    <AppLayout crumbs={[{ label: 'Dashboard' }]}>
      {critical && (
        <Banner tone="danger" rounded className="mb-6" title={critical.title} action={<Link href="/observability/alerts" className="text-current underline">View alert</Link>}>
          {critical.description}
        </Banner>
      )}
      <PageHeader
        pretitle="Overview"
        title={`Good ${hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'}, ${me.name.split(' ')[0]}`}
        description="Business and system health across all Acme products."
        actions={
          <>
            <TimeRangePicker value={range} onChange={setRange} />
            <Button variant="secondary" size="sm">
              <ArrowDownToLine />
              Export
            </Button>
            <Button size="sm">
              <Plus />
              New report
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPIS.map((k) => (
          <Card key={k.label}>
            <Card.Content className="flex flex-row items-end justify-between gap-3">
              <Statistic label={k.label} value={k.value} format={k.format} suffix={k.suffix} trend={k.trend} invertTrend={k.invert} caption="vs last period" size="sm" />
              <Sparkline data={k.data} type="area" color={k.slot} aria-label={`${k.label} trend`} />
            </Card.Content>
          </Card>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <Card.Content>
            <LineChart
              title="Traffic"
              description="Requests per second by region"
              area
              labels={axis(range)}
              series={[
                { id: 'eu', name: 'eu-west-1', data: metric('rps', range) },
                { id: 'ap', name: 'ap-southeast-1', data: metric('rps', range).map((v, i) => Math.round(v * 0.62 + (i % 5) * 8)) },
              ]}
            />
          </Card.Content>
        </Card>
        <Card>
          <Card.Content>
            <DonutChart
              title="Traffic sources"
              size={160}
              segments={[
                { id: 'search', label: 'Search', value: 4820 },
                { id: 'direct', label: 'Direct', value: 3110 },
                { id: 'social', label: 'Social', value: 1640 },
                { id: 'email', label: 'Email', value: 890 },
              ]}
            />
          </Card.Content>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <Card.Header className="flex-row items-center justify-between">
            <div>
              <Card.Title>Recent orders</Card.Title>
              <Card.Description>Last 6 of 1,284 this month</Card.Description>
            </div>
            <Link href="/billing" className="text-sm">
              View all
            </Link>
          </Card.Header>
          <Card.Content>
            <Table variant="secondary">
              <Table.ScrollContainer>
                <Table.Content aria-label="Recent orders" className="min-w-[560px]">
                  <Table.Header>
                    <Table.Column isRowHeader>Order</Table.Column>
                    <Table.Column>Customer</Table.Column>
                    <Table.Column>Status</Table.Column>
                    <Table.Column>Placed</Table.Column>
                    <Table.Column className="text-end">Amount</Table.Column>
                  </Table.Header>
                  <Table.Body>
                    {ORDERS.map((o) => (
                      <Table.Row key={o.id} id={o.id}>
                        <Table.Cell className="font-mono text-xs">{o.id}</Table.Cell>
                        <Table.Cell>
                          <div className="flex items-center gap-2">
                            <Avatar size="sm">
                              <Avatar.Fallback>{o.customer.initials}</Avatar.Fallback>
                            </Avatar>
                            <div className="flex flex-col">
                              <span className="text-sm">{o.customer.name}</span>
                              <span className="text-xs text-muted">{o.customer.email}</span>
                            </div>
                          </div>
                        </Table.Cell>
                        <Table.Cell>
                          <Chip size="sm" variant="soft" color={ORDER_TONE[o.status]}>
                            {o.status}
                          </Chip>
                        </Table.Cell>
                        <Table.Cell className="text-sm text-muted">{o.date}</Table.Cell>
                        <Table.Cell className="text-end tabular-nums">{money(o.amount)}</Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table.Content>
              </Table.ScrollContainer>
            </Table>
          </Card.Content>
        </Card>
        <Card>
          <Card.Header className="flex-row items-center justify-between">
            <Card.Title>Activity</Card.Title>
            <Link href="/changelog" className="text-sm">
              All
            </Link>
          </Card.Header>
          <Card.Content>
            <Timeline
              aria-label="Recent activity"
              items={activity.slice(0, 5).map((a) => ({
                id: a.id,
                time: relative(a.time),
                title: (
                  <span>
                    <strong className="font-medium">{a.who}</strong> <span className="text-muted">{a.action}</span> {a.target}
                  </span>
                ),
                marker: (
                  <Avatar size="sm" className="size-7">
                    <Avatar.Fallback className="text-[10px]">{a.initials}</Avatar.Fallback>
                  </Avatar>
                ),
              }))}
            />
          </Card.Content>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card>
          <Card.Content>
            <BarChart
              title="Signups by channel"
              categories={['Q1', 'Q2', 'Q3', 'Q4']}
              stacked
              series={[
                { id: 'organic', name: 'Organic', data: [420, 510, 580, 640] },
                { id: 'paid', name: 'Paid', data: [300, 280, 360, 410] },
                { id: 'referral', name: 'Referral', data: [120, 160, 150, 210] },
              ]}
            />
          </Card.Content>
        </Card>
        <Card>
          <Card.Header className="flex-row items-center justify-between">
            <Card.Title>Service health</Card.Title>
            <Link href="/observability" className="text-sm">
              Open
            </Link>
          </Card.Header>
          <Card.Content>
            <ul className="flex flex-col gap-3">
              {services.slice(0, 6).map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium">{s.name}</span>
                  <StatusDot status={s.status === 'operational' ? 'success' : s.status === 'degraded' ? 'warning' : 'error'} label={s.status} size="sm" />
                </li>
              ))}
            </ul>
          </Card.Content>
        </Card>
        <Onboarding />
      </div>
    </AppLayout>
  )
}
