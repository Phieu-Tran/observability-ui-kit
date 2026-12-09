import { useState, type ComponentType, type ReactNode } from 'react'
import { CalendarDate } from '@internationalized/date'
import { Avatar, AvatarGroup, Button, Card, Checkbox, Label, Link, ProgressBar, Table, ToggleButton, ToggleButtonGroup } from '@heroui/react'
import { ArrowDownToLine, ArrowUpRight, Persons, Plus, ShoppingCart, Wallet } from '@gravity-ui/icons'
import { Banner } from '../../composites/banner/component'
import { BarChart } from '../../composites/bar-chart/component'
import { DateRangeFilter, type DateRange } from '../../composites/date-range-filter/component'
import { Tour, type TourStep } from '../../composites/tour/component'
import { DonutChart } from '../../composites/donut-chart/component'
import { LineChart } from '../../composites/line-chart/component'
import { Sparkline } from '../../composites/sparkline/component'
import { StatusDot } from '../../composites/status-dot/component'
import { Trending } from '../../composites/trending/component'
import { PageHeader } from '../blocks/PageHeader'
import { APP_TODAY } from '../blocks/TimeRangePicker'
import { me, users } from '../data/people'
import { daily, money, monthly } from '../data/seed'
import { alerts, services } from '../data/telemetry'
import { AppLayout } from '../layout/AppLayout'

type AvatarColor = 'accent' | 'success' | 'warning' | 'danger' | 'default'
const AVATAR_COLORS: AvatarColor[] = ['accent', 'success', 'warning', 'danger', 'default']
const avatarColor = (i: number) => AVATAR_COLORS[i % AVATAR_COLORS.length]

const DAYS = Array.from({ length: 30 }, (_, i) => APP_TODAY.subtract({ days: 29 - i }))
const dayLabel = (d: CalendarDate) => `${d.day}/${d.month}`
/** 1.5k, 3k, 0: short thousands without a trailing .0 */
const thousands = (v: number, prefix = '') => (v === 0 ? `${prefix}0` : `${prefix}${Number((v / 1000).toFixed(1))}k`)

/** 7-day rolling mean (full windows only): card sparklines show the trend, not the weekend dips. */
const rolling = (data: readonly number[], n = 7) =>
  data.slice(n - 1).map((_, i) => data.slice(i, i + n).reduce((a, v) => a + v, 0) / n)

const SERIES = {
  revenue: { label: 'Revenue', unit: '$', current: daily(31, 30, 4300, { growth: 0.3 }), previous: daily(37, 30, 3900, { growth: 0.12 }), fmt: (v: number) => thousands(v, '$') },
  users: { label: 'Active users', unit: '', current: daily(41, 30, 1650, { growth: 0.25, weekend: 0.34 }), previous: daily(43, 30, 1480, { growth: 0.1, weekend: 0.34 }), fmt: (v: number) => thousands(v) },
  orders: { label: 'Orders', unit: '', current: daily(51, 30, 44, { growth: -0.08, noise: 0.1 }), previous: daily(53, 30, 45, { growth: 0.05, noise: 0.1 }), fmt: (v: number) => `${Math.round(v)}` },
} as const
type SeriesKey = keyof typeof SERIES

const ORDERS = users.slice(2, 8).map((u, i) => ({
  id: `#${10482 - i}`,
  customer: u,
  idx: i,
  amount: [214, 1280, 89, 640, 45.5, 320][i],
  status: (['paid', 'paid', 'refunded', 'pending', 'paid', 'failed'] as const)[i],
  date: `${i * 17 + 4} min ago`,
}))
const ORDER_KIND = { paid: 'success', pending: 'pending', refunded: 'offline', failed: 'error' } as const

/** Soft tinted icon tile (Tabler "avatar bg-*-lt"), colored by a chart slot so it works in both themes. */
function IconTile({ icon: Icon, slot }: { icon: ComponentType<{ className?: string }>; slot: number }) {
  const c = `var(--chart-${slot + 1})`
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl" style={{ background: `color-mix(in oklch, ${c} 14%, transparent)`, color: c }} aria-hidden>
      <Icon className="size-5" />
    </span>
  )
}

/** The highlighted balance card: accent gradient, white text, soft decorative circles. */
function HeroCard() {
  return (
    <div className="relative overflow-hidden rounded-3xl p-5 text-accent-foreground shadow-surface" style={{ background: 'linear-gradient(135deg, var(--accent), color-mix(in oklch, var(--accent) 55%, var(--chart-7)))' }}>
      <span className="pointer-events-none absolute -end-10 -top-12 size-40 rounded-full bg-white/10" aria-hidden />
      <span className="pointer-events-none absolute -bottom-16 end-16 size-32 rounded-full bg-white/10" aria-hidden />
      <div className="relative flex items-center gap-2 text-sm opacity-90">
        <Wallet className="size-4" aria-hidden />
        Revenue this month
      </div>
      <p className="relative mt-3 text-3xl font-semibold tracking-tight tabular-nums">$128,430</p>
      <div className="relative mt-1 flex items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-0.5 rounded-full bg-white/20 px-2 py-0.5 font-medium">
          <ArrowUpRight className="size-3" aria-hidden />
          8.1%
        </span>
        <span className="opacity-90">vs $118,800 last month</span>
      </div>
      <div className="relative mt-4">
        <Sparkline data={rolling(SERIES.revenue.current)} color="rgba(255,255,255,0.95)" type="area" width="100%" height={48} aria-label="Revenue, last 30 days, rising" />
      </div>
    </div>
  )
}

function StatCard({ icon, slot, label, value, trend, invert, data }: { icon: ComponentType<{ className?: string }>; slot: number; label: string; value: ReactNode; trend: number; invert?: boolean; data: number[] }) {
  return (
    <Card>
      <Card.Content className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <IconTile icon={icon} slot={slot} />
          <span className="text-sm text-muted">{label}</span>
        </div>
        <div className="flex items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-2xl font-semibold tracking-tight tabular-nums">{value}</span>
            <Trending value={trend} invert={invert} size="sm" />
          </div>
          <Sparkline data={rolling(data)} color={slot} type="area" width={96} height={36} aria-label={`${label} trend`} />
        </div>
      </Card.Content>
    </Card>
  )
}

const TOUR: TourStep[] = [
  { title: 'Welcome to Acme Console', description: 'A one-minute tour of the dashboard. Esc skips at any time.' },
  { target: '[data-tour="range"]', title: 'Pick a date range', description: 'Presets from 7 days to a year, or any custom range. Every card on this page follows it.' },
  { target: '[data-tour="kpis"]', title: 'Your numbers at a glance', description: 'Revenue, active users and orders, with the trend against the previous period.' },
  { target: '[data-tour="performance"]', title: 'Compare periods', description: 'Switch the metric; the dashed line is the previous period. Hover for exact values, or open the table view.' },
  { target: '[data-tour="search"]', title: 'Find anything', description: 'Press Ctrl+K to jump to any page, service or teammate.' },
]

const STEPS = [
  { id: 'invite', label: 'Invite your team', done: true },
  { id: 'connect', label: 'Connect a data source', done: true },
  { id: 'alert', label: 'Create your first alert rule', done: false },
  { id: 'status', label: 'Publish a status page', done: false },
]

function Onboarding({ onTour }: { onTour: () => void }) {
  const [done, setDone] = useState(new Set(STEPS.filter((s) => s.done).map((s) => s.id)))
  return (
    <Card>
      <Card.Header className="flex-row items-start justify-between gap-2">
        <div>
          <Card.Title>Get started</Card.Title>
          <Card.Description>
            {done.size} of {STEPS.length} steps complete
          </Card.Description>
        </div>
        <Button size="sm" variant="secondary" onPress={onTour}>
          Take the tour
        </Button>
      </Card.Header>
      <Card.Content className="flex flex-col gap-4">
        <ProgressBar aria-label="Onboarding progress" size="sm" value={done.size} maxValue={STEPS.length} color={done.size === STEPS.length ? 'success' : 'accent'}>
          <ProgressBar.Track>
            <ProgressBar.Fill />
          </ProgressBar.Track>
        </ProgressBar>
        <ul className="flex flex-col gap-2.5">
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
  const [range, setRange] = useState<DateRange | null>({ start: DAYS[0], end: APP_TODAY })
  const [metric, setMetric] = useState<SeriesKey>('revenue')
  const [touring, setTouring] = useState(false)
  const critical = alerts.find((a) => a.severity === 'critical' && a.state === 'firing')
  const s = SERIES[metric]
  const team = users.slice(0, 6)
  const tx = ORDERS.slice(0, 5)
  return (
    <AppLayout crumbs={[{ label: 'Dashboard' }]}>
      {critical && (
        <Banner tone="danger" rounded className="mb-6" title={critical.title} action={<Link href="/observability/alerts" className="text-current underline">View alert</Link>}>
          {critical.description}
        </Banner>
      )}
      <PageHeader
        pretitle="Overview"
        title={`Good afternoon, ${me.name.split(' ')[0]}`}
        description="Here is how Acme is doing. Everything below follows the date range on the right."
        actions={
          <>
            <span data-tour="range" className="inline-flex">
              <DateRangeFilter value={range} onChange={setRange} today={APP_TODAY} aria-label="Dashboard range" />
            </span>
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

      <div className="grid gap-5 xl:grid-cols-12">
        {/* Left: balances + main chart */}
        <div className="flex flex-col gap-5 xl:col-span-8">
          <div data-tour="kpis" className="grid gap-5 md:grid-cols-3">
            <HeroCard />
            <StatCard icon={Persons} slot={2} label="Active users" value="48.2k" trend={12.4} data={SERIES.users.current} />
            <StatCard icon={ShoppingCart} slot={1} label="Orders" value="1,284" trend={-2.1} data={SERIES.orders.current} />
          </div>
          <Card data-tour="performance">
            <Card.Header className="flex-row flex-wrap items-start justify-between gap-3">
              <div>
                <Card.Title>Performance</Card.Title>
                <Card.Description>This period vs the previous one</Card.Description>
              </div>
              <ToggleButtonGroup aria-label="Metric" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[metric]} onSelectionChange={(k) => setMetric([...k][0] as SeriesKey)}>
                {(Object.keys(SERIES) as SeriesKey[]).map((k, i) => (
                  <ToggleButton key={k} id={k}>
                    {i > 0 && <ToggleButtonGroup.Separator />}
                    {SERIES[k].label}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Card.Header>
            <Card.Content>
              <LineChart
                title={s.label}
                height={300}
                area
                labels={DAYS.map(dayLabel)}
                formatValue={s.fmt}
                toggleable
                series={[
                  { id: 'current', name: 'This period', data: [...s.current], slot: 0 },
                  { id: 'previous', name: 'Previous period', data: [...s.previous], slot: 6, dashed: true },
                ]}
              />
            </Card.Content>
          </Card>
        </div>

        {/* Right: team + transactions */}
        <div className="flex flex-col gap-5 xl:col-span-4">
          <Card>
            <Card.Header className="flex-row items-center justify-between">
              <div>
                <Card.Title>On call this week</Card.Title>
                <Card.Description>Platform rotation</Card.Description>
              </div>
              <Link href="/users" className="text-sm">
                Team
              </Link>
            </Card.Header>
            <Card.Content className="flex flex-col gap-4">
              <AvatarGroup>
                {team.map((u, i) => (
                  <Avatar key={u.id} color={avatarColor(i)} variant="soft" aria-label={u.name}>
                    <Avatar.Fallback>{u.initials}</Avatar.Fallback>
                  </Avatar>
                ))}
                <AvatarGroup.Count>+{users.length - team.length}</AvatarGroup.Count>
              </AvatarGroup>
              <ul className="flex flex-col gap-3">
                {team.slice(0, 3).map((u, i) => (
                  <li key={u.id} className="flex items-center gap-3">
                    <Avatar size="sm" color={avatarColor(i)} variant="soft">
                      <Avatar.Fallback>{u.initials}</Avatar.Fallback>
                    </Avatar>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-medium">{u.name}</span>
                      <span className="truncate text-xs text-muted">{u.title}</span>
                    </span>
                    <StatusDot status={i === 0 ? 'online' : i === 1 ? 'away' : 'offline'} size="sm" />
                  </li>
                ))}
              </ul>
            </Card.Content>
          </Card>
          <Card className="flex-1">
            <Card.Header className="flex-row items-center justify-between">
              <Card.Title>Recent transactions</Card.Title>
              <Link href="/billing" className="text-sm">
                All
              </Link>
            </Card.Header>
            <Card.Content>
              <ul className="flex flex-col gap-4">
                {tx.map((o) => (
                  <li key={o.id} className="flex items-center gap-3">
                    <Avatar size="sm" color={avatarColor(o.idx + 2)} variant="soft">
                      <Avatar.Fallback>{o.customer.initials}</Avatar.Fallback>
                    </Avatar>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-medium">{o.customer.name}</span>
                      <span className="text-xs text-muted">{o.date}</span>
                    </span>
                    <span className="flex flex-col items-end gap-0.5">
                      <span className={`text-sm font-semibold tabular-nums ${o.status === 'refunded' || o.status === 'failed' ? 'text-muted line-through' : ''}`}>{money(o.amount)}</span>
                      <StatusDot status={ORDER_KIND[o.status]} label={o.status} size="sm" />
                    </span>
                  </li>
                ))}
              </ul>
            </Card.Content>
          </Card>
        </div>

        {/* Full-width "Statistics" card, like nextui-dashboard-template: big stacked smooth area */}
        <Card className="xl:col-span-12">
          <Card.Content>
            <LineChart
              title="Statistics"
              description="Sessions by channel, last 12 months"
              height={340}
              stacked
              labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
              formatValue={(v) => thousands(v)}
              series={[
                { id: 'organic', name: 'Organic', data: monthly(61, 12, 7200, 11800), slot: 0 },
                { id: 'paid', name: 'Paid', data: monthly(62, 12, 4800, 6400, 0.12), slot: 2 },
                { id: 'referral', name: 'Referral', data: monthly(63, 12, 1900, 3600, 0.05), slot: 6 },
              ]}
            />
          </Card.Content>
        </Card>

        {/* Bottom row */}
        <Card className="xl:col-span-4">
          <Card.Content>
            <DonutChart
              title="Traffic sources"
              description="Sessions this period"
              size={156}
              thickness={18}
              segments={[
                { id: 'search', label: 'Search', value: 4820 },
                { id: 'direct', label: 'Direct', value: 3110 },
                { id: 'social', label: 'Social', value: 1640 },
                { id: 'email', label: 'Email', value: 890 },
              ]}
            />
          </Card.Content>
        </Card>
        <Card className="xl:col-span-4">
          <Card.Content>
            <BarChart
              title="Signups by channel"
              description="Per quarter"
              categories={['Q1', 'Q2', 'Q3', 'Q4']}
              stacked
              height={220}
              series={[
                { id: 'organic', name: 'Organic', data: [420, 510, 580, 640] },
                { id: 'paid', name: 'Paid', data: [300, 280, 360, 410] },
                { id: 'referral', name: 'Referral', data: [120, 160, 150, 210] },
              ]}
            />
          </Card.Content>
        </Card>
        <div className="xl:col-span-4">
          <Onboarding onTour={() => setTouring(true)} />
        </div>

        <Card className="xl:col-span-8">
          <Card.Header className="flex-row items-center justify-between">
            <div>
              <Card.Title>Latest orders</Card.Title>
              <Card.Description>6 of 1,284 this month</Card.Description>
            </div>
            <Link href="/billing" className="text-sm">
              View all
            </Link>
          </Card.Header>
          <Card.Content>
            <Table variant="secondary">
              <Table.ScrollContainer>
                <Table.Content aria-label="Latest orders" className="min-w-[560px]">
                  <Table.Header>
                    <Table.Column isRowHeader>Customer</Table.Column>
                    <Table.Column>Order</Table.Column>
                    <Table.Column>Status</Table.Column>
                    <Table.Column>Placed</Table.Column>
                    <Table.Column className="text-end">Amount</Table.Column>
                  </Table.Header>
                  <Table.Body>
                    {ORDERS.map((o) => (
                      <Table.Row key={o.id} id={o.id}>
                        <Table.Cell>
                          <div className="flex items-center gap-3">
                            <Avatar size="sm" color={avatarColor(o.idx + 2)} variant="soft">
                              <Avatar.Fallback>{o.customer.initials}</Avatar.Fallback>
                            </Avatar>
                            <div className="flex flex-col">
                              <span className="text-sm font-medium">{o.customer.name}</span>
                              <span className="text-xs text-muted">{o.customer.email}</span>
                            </div>
                          </div>
                        </Table.Cell>
                        <Table.Cell className="font-mono text-xs text-muted">{o.id}</Table.Cell>
                        <Table.Cell>
                          <StatusDot status={ORDER_KIND[o.status]} label={o.status} size="sm" variant="badge" />
                        </Table.Cell>
                        <Table.Cell className="text-sm text-muted">{o.date}</Table.Cell>
                        <Table.Cell className="text-end font-medium tabular-nums">{money(o.amount)}</Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table.Content>
              </Table.ScrollContainer>
            </Table>
          </Card.Content>
        </Card>
        <Card className="xl:col-span-4">
          <Card.Header className="flex-row items-center justify-between">
            <Card.Title>Service health</Card.Title>
            <Link href="/observability" className="text-sm">
              Open
            </Link>
          </Card.Header>
          <Card.Content>
            <ul className="flex flex-col gap-3.5">
              {services.slice(0, 6).map((sv) => (
                <li key={sv.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex flex-col">
                    <span className="font-medium">{sv.name}</span>
                    <span className="text-xs text-muted tabular-nums">
                      {sv.uptime}% · {sv.p95 ? `${sv.p95} ms` : 'down'}
                    </span>
                  </span>
                  <StatusDot status={sv.status === 'operational' ? 'success' : sv.status === 'degraded' ? 'warning' : 'error'} label={sv.status} size="sm" variant="badge" />
                </li>
              ))}
            </ul>
          </Card.Content>
        </Card>
      </div>
      <Tour steps={TOUR} isOpen={touring} onOpenChange={setTouring} />
    </AppLayout>
  )
}
