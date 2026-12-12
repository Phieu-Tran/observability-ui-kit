import { useState } from 'react'
import { Card, Chip, Meter, Table } from '@heroui/react'
import { ArrowDownLeft, ArrowUpRight, CreditCard, Wallet } from '@gravity-ui/icons'
import { BarChart } from '../../../composites/bar-chart/component'
import { DonutChart } from '../../../composites/donut-chart/component'
import { LineChart } from '../../../composites/line-chart/component'
import { RadialGauge } from '../../../composites/radial-gauge/component'
import { StatusDot } from '../../../composites/status-dot/component'
import { TreemapChart } from '../../../composites/treemap-chart/component'
import { ChartCard } from '../../../blocks/chart-card/component'
import { PageHeader } from '../../../blocks/page-header/component'
import { StatsRow } from '../../../blocks/stats-row/component'
import { monthly } from '../../data/seed'
import { AppLayout } from '../../layout/AppLayout'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const money = (v: number, d = 0) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: d }).format(v)
const short = (v: number) =>
  Math.abs(v) >= 1_000_000 ? `$${Number((v / 1_000_000).toFixed(2))}M` : Math.abs(v) >= 1000 ? `$${Number((v / 1000).toFixed(1))}k` : `$${Math.round(v)}`

const INCOME = monthly(91, 12, 182_000, 248_000, 0.06)
const EXPENSES = monthly(92, 12, 141_000, 176_000, 0.09)

const BUDGETS = [
  { id: 'cloud', label: 'Cloud infrastructure', spent: 41_200, limit: 45_000 },
  { id: 'payroll', label: 'Payroll', spent: 96_000, limit: 98_000 },
  { id: 'marketing', label: 'Marketing', spent: 12_800, limit: 20_000 },
  { id: 'tools', label: 'Software and tools', spent: 7_950, limit: 7_000 },
]

const TX = [
  { id: 't1', who: 'Globex Corp.', what: 'Invoice INV-2026-118', amount: 84_000, kind: 'in', status: 'success', date: 'Dec 9' },
  { id: 't2', who: 'Amazon Web Services', what: 'Cloud, November', amount: -38_412.55, kind: 'out', status: 'success', date: 'Dec 8' },
  { id: 't3', who: 'Payroll run', what: '48 people', amount: -96_000, kind: 'out', status: 'pending', date: 'Dec 8' },
  { id: 't4', who: 'Initech', what: 'Invoice INV-2026-117', amount: 52_500, kind: 'in', status: 'pending', date: 'Dec 6' },
  { id: 't5', who: 'Figma', what: 'Organization plan', amount: -1_440, kind: 'out', status: 'success', date: 'Dec 5' },
] as const

/** Company finance: balance, income vs expenses, cash runway, spending mix, budgets and recent transactions. */
export function FinanceDashboard() {
  const [view, setView] = useState<'bars' | 'net'>('bars')
  const net = INCOME.map((v, i) => v - EXPENSES[i])
  return (
    <AppLayout crumbs={[{ label: 'Dashboards' }, { label: 'Finance' }]}>
      <PageHeader pretitle="Dashboards" title="Finance" description="Acme Inc. · fiscal year 2026" />
      <StatsRow
        items={[
          { id: 'cash', label: 'Cash balance', value: 2_418_300, trend: 4.2, icon: <Wallet />, slot: 0 },
          { id: 'in', label: 'Income (Dec)', value: INCOME[11], trend: 7.8, icon: <ArrowDownLeft />, slot: 2 },
          { id: 'out', label: 'Expenses (Dec)', value: EXPENSES[11], trend: 2.1, invertTrend: true, icon: <ArrowUpRight />, slot: 1 },
          { id: 'card', label: 'Card spend', value: 18_240, trend: -12.5, invertTrend: true, icon: <CreditCard />, slot: 6 },
        ].map((k) => ({ ...k, format: { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 } }))}
      />

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title="Cash flow"
          description="Monthly income and expenses"
          metrics={{ 'aria-label': 'Cash flow view', options: [{ id: 'bars', label: 'In and out' }, { id: 'net', label: 'Net' }], value: view, onChange: (v) => setView(v as 'bars' | 'net') }}
        >
            {view === 'bars' ? (
              <BarChart
                title="Income and expenses"
                height={280}
                formatValue={short}
                categories={MONTHS}
                series={[
                  { id: 'in', name: 'Income', data: INCOME, slot: 2 },
                  { id: 'out', name: 'Expenses', data: EXPENSES, slot: 1 },
                ]}
              />
            ) : (
              <LineChart title="Net cash flow" area height={280} labels={MONTHS} formatValue={short} series={[{ id: 'net', name: 'Net', data: net, slot: 0 }]} />
            )}
        </ChartCard>
        <Card>
          <Card.Header>
            <Card.Title>Runway</Card.Title>
            <Card.Description>At the last 3 months’ burn</Card.Description>
          </Card.Header>
          <Card.Content className="flex flex-col items-center gap-2">
            <RadialGauge value={26} max={36} valueLabel="26 mo" label="Target: 24 months" size={160} tone="success" />
            <p className="text-center text-sm text-muted">Net positive in 9 of 12 months. Burn falls to $0 at current growth by Q3 2027.</p>
          </Card.Content>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card>
          <Card.Content>
            <DonutChart
              title="Where money goes"
              description="Expenses this year"
              size={150}
              thickness={18}
              formatValue={short}
              segments={[
                { id: 'payroll', label: 'Payroll', value: 1_104_000 },
                { id: 'cloud', label: 'Cloud', value: 462_000 },
                { id: 'marketing', label: 'Marketing', value: 188_000 },
                { id: 'office', label: 'Office', value: 96_000 },
                { id: 'tools', label: 'Tools', value: 84_000 },
              ]}
            />
          </Card.Content>
        </Card>
        <Card>
          <Card.Header>
            <Card.Title>Budgets</Card.Title>
            <Card.Description>December</Card.Description>
          </Card.Header>
          <Card.Content className="flex flex-col gap-4">
            {BUDGETS.map((b) => {
              const pct = Math.round((b.spent / b.limit) * 100)
              return (
                <Meter key={b.id} value={Math.min(pct, 100)} aria-label={`${b.label}: ${pct}% of budget`} size="sm" color={pct > 100 ? 'danger' : pct >= 90 ? 'warning' : 'success'}>
                  <div className="flex w-full items-center justify-between gap-2 text-sm">
                    <span>{b.label}</span>
                    <span className={`text-xs tabular-nums ${pct > 100 ? 'text-danger' : 'text-muted'}`}>
                      {short(b.spent)} / {short(b.limit)}
                    </span>
                  </div>
                  <Meter.Track>
                    <Meter.Fill />
                  </Meter.Track>
                </Meter>
              )
            })}
          </Card.Content>
        </Card>
        <Card>
          <Card.Header>
            <Card.Title>Recent transactions</Card.Title>
          </Card.Header>
          <Card.Content>
            <Table variant="secondary">
              <Table.ScrollContainer>
                <Table.Content aria-label="Recent transactions">
                  <Table.Header>
                    <Table.Column isRowHeader>Party</Table.Column>
                    <Table.Column className="text-end">Amount</Table.Column>
                  </Table.Header>
                  <Table.Body>
                    {TX.map((t) => (
                      <Table.Row key={t.id} id={t.id}>
                        <Table.Cell>
                          <span className="flex flex-col">
                            <span className="text-sm font-medium">{t.who}</span>
                            <span className="text-xs text-muted">
                              {t.what} · {t.date}
                            </span>
                          </span>
                        </Table.Cell>
                        <Table.Cell className="text-end">
                          <span className="flex flex-col items-end gap-0.5">
                            <span className={`text-sm font-semibold tabular-nums ${t.kind === 'in' ? 'text-success' : ''}`}>
                              {t.kind === 'in' ? '+' : '−'}
                              {money(Math.abs(t.amount), 2)}
                            </span>
                            {t.status === 'pending' ? (
                              <StatusDot status="pending" label="pending" size="sm" />
                            ) : (
                              <Chip size="sm" variant="soft" color="success">
                                cleared
                              </Chip>
                            )}
                          </span>
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table.Content>
              </Table.ScrollContainer>
            </Table>
          </Card.Content>
        </Card>
      </div>
      <Card className="mt-4">
        <Card.Content>
          <TreemapChart
            title="Where the money went"
            description="December spend by category; open a box to see its parts"
            formatValue={(v) => short(v)}
            data={[
              { id: 'payroll', name: 'Payroll', children: [{ id: 'eng', name: 'Engineering', value: 58_000 }, { id: 'sales', name: 'Sales', value: 21_000 }, { id: 'support', name: 'Support', value: 11_000 }, { id: 'ops', name: 'Operations', value: 6_000 }] },
              { id: 'cloud', name: 'Cloud', children: [{ id: 'compute', name: 'Compute', value: 22_400 }, { id: 'db', name: 'Databases', value: 9_800 }, { id: 'storage', name: 'Storage', value: 5_200 }, { id: 'net', name: 'Network', value: 3_800 }] },
              { id: 'marketing', name: 'Marketing', children: [{ id: 'ads', name: 'Ads', value: 7_600 }, { id: 'events', name: 'Events', value: 3_900 }, { id: 'content', name: 'Content', value: 1_300 }] },
              { id: 'tools', name: 'Software', value: 7_950 },
              { id: 'office', name: 'Office', value: 4_200 },
            ]}
          />
        </Card.Content>
      </Card>
    </AppLayout>
  )
}
