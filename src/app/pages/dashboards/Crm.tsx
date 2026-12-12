import { Avatar, Card, Chip, Link, ProgressBar } from '@heroui/react'
import { BarChart } from '../../../composites/bar-chart/component'
import { LineChart } from '../../../composites/line-chart/component'
import { List } from '../../../composites/list/component'
import { RadarChart } from '../../../composites/radar-chart/component'
import { RadialGauge } from '../../../composites/radial-gauge/component'
import { Timeline } from '../../../composites/timeline/component'
import { PageHeader } from '../../../blocks/page-header/component'
import { StatsRow } from '../../../blocks/stats-row/component'
import { monthly } from '../../data/seed'
import { AppLayout } from '../../layout/AppLayout'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const usd = (v: number) => (v >= 1_000_000 ? `$${Number((v / 1_000_000).toFixed(2))}M` : v >= 1000 ? `$${Number((v / 1000).toFixed(1))}k` : `$${Math.round(v)}`)

const STAGES = [
  { id: 'lead', label: 'Lead', count: 84, value: 1_260_000, slot: 6 },
  { id: 'qualified', label: 'Qualified', count: 41, value: 980_000, slot: 0 },
  { id: 'proposal', label: 'Proposal', count: 19, value: 612_000, slot: 3 },
  { id: 'negotiation', label: 'Negotiation', count: 9, value: 384_000, slot: 1 },
  { id: 'won', label: 'Won (Q4)', count: 14, value: 455_000, slot: 2 },
]

const REPS = [
  { id: 'lp', name: 'Linh Pham', initials: 'LP', won: 142_000, quota: 150_000 },
  { id: 'hl', name: 'Huy Le', initials: 'HL', won: 118_500, quota: 150_000 },
  { id: 'an', name: 'An Nguyen', initials: 'AN', won: 96_200, quota: 120_000 },
  { id: 'ct', name: 'Chi Tran', initials: 'CT', won: 61_000, quota: 120_000 },
]

const DEALS = [
  { id: 'd1', company: 'Globex', initials: 'GX', value: 84_000, stage: 'Negotiation', close: 'Dec 18' },
  { id: 'd2', company: 'Initech', initials: 'IN', value: 52_500, stage: 'Proposal', close: 'Dec 22' },
  { id: 'd3', company: 'Umbrella', initials: 'UM', value: 120_000, stage: 'Negotiation', close: 'Jan 8' },
  { id: 'd4', company: 'Hooli', initials: 'HO', value: 38_000, stage: 'Qualified', close: 'Jan 15' },
]

/** Sales CRM: pipeline by stage, revenue won, win rate, reps vs quota, deals closing soon and recent activity. */
export function CrmDashboard() {
  const won = monthly(81, 12, 98_000, 162_000, 0.1)
  const target = MONTHS.map((_, i) => 110_000 + i * 4_500)
  return (
    <AppLayout crumbs={[{ label: 'Dashboards' }, { label: 'CRM' }]}>
      <PageHeader pretitle="Dashboards" title="Sales CRM" description="Pipeline and revenue for 2026" />
      <StatsRow
        items={[
          { id: 'won', label: 'Revenue won (YTD)', value: won.reduce((a, v) => a + v, 0), format: { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2 }, trend: 18.4, caption: 'vs 2025' },
          { id: 'pipeline', label: 'Open pipeline', value: STAGES.slice(0, 4).reduce((a, s) => a + s.value, 0), format: { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2 }, trend: 6.1, caption: 'vs last month' },
          { id: 'avg', label: 'Average deal', value: 32_400, format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }, trend: -3.2, caption: 'vs last quarter' },
          { id: 'cycle', label: 'Sales cycle', value: 38, suffix: 'days', trend: -8, invertTrend: true, caption: 'faster than Q3' },
        ]}
      />

      <Card className="mt-4">
        <Card.Header>
          <Card.Title>Pipeline</Card.Title>
          <Card.Description>Deals and value by stage</Card.Description>
        </Card.Header>
        <Card.Content>
          <ol className="grid gap-3 sm:grid-cols-5" aria-label="Pipeline stages">
            {STAGES.map((s, i) => (
              <li key={s.id} className="flex flex-col gap-2 rounded-2xl bg-surface-secondary p-3">
                <span className="flex items-center justify-between text-xs text-muted">
                  <span className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full" style={{ background: `var(--chart-${s.slot + 1})` }} aria-hidden />
                    {s.label}
                  </span>
                  <span className="tabular-nums">{s.count} deals</span>
                </span>
                <span className="text-xl font-semibold tabular-nums">{usd(s.value)}</span>
                <span className="text-xs text-muted">
                  {i < STAGES.length - 2 ? `${Math.round((STAGES[i + 1].count / s.count) * 100)}% move on` : i === STAGES.length - 2 ? 'Last step before signing' : 'Closed this quarter'}
                </span>
              </li>
            ))}
          </ol>
        </Card.Content>
      </Card>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <Card.Content>
            <LineChart
              title="Revenue won"
              description="Monthly, against target (dashed)"
              area
              height={280}
              labels={MONTHS}
              formatValue={usd}
              series={[
                { id: 'won', name: 'Won', data: won, slot: 2 },
                { id: 'target', name: 'Target', data: target, slot: 6, dashed: true },
              ]}
            />
          </Card.Content>
        </Card>
        <Card>
          <Card.Header>
            <Card.Title>Win rate</Card.Title>
            <Card.Description>Q4, deals that reached a decision</Card.Description>
          </Card.Header>
          <Card.Content className="flex flex-col items-center gap-3">
            <RadialGauge value={31} label="14 won of 45 decided" size={150} tone="accent" />
            <BarChart
              title="Lost reasons"
              orientation="horizontal"
              showValues
              categories={['Price', 'Timing', 'Competitor', 'No budget']}
              series={[{ id: 'lost', name: 'Deals', data: [12, 8, 7, 4], slot: 7 }]}
            />
          </Card.Content>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card>
          <Card.Header>
            <Card.Title>Reps vs quota</Card.Title>
            <Card.Description>Q4</Card.Description>
          </Card.Header>
          <Card.Content className="flex flex-col gap-4">
            {REPS.map((r) => {
              const pct = Math.round((r.won / r.quota) * 100)
              return (
                <ProgressBar key={r.id} value={pct} aria-label={`${r.name}: ${pct}% of quota`} size="sm" color={pct >= 90 ? 'success' : pct >= 60 ? 'accent' : 'warning'}>
                  <div className="flex w-full items-center justify-between gap-2 text-sm">
                    <span className="flex items-center gap-2">
                      <Avatar size="sm" className="size-6" aria-hidden>
                        <Avatar.Fallback className="text-[10px]">{r.initials}</Avatar.Fallback>
                      </Avatar>
                      {r.name}
                    </span>
                    <span className="text-xs text-muted tabular-nums">
                      {usd(r.won)} / {usd(r.quota)}
                    </span>
                  </div>
                  <ProgressBar.Track>
                    <ProgressBar.Fill />
                  </ProgressBar.Track>
                </ProgressBar>
              )
            })}
          </Card.Content>
        </Card>
        <Card>
          <Card.Content>
            <List
              aria-label="Closing soon"
              header="Closing soon"
              items={DEALS.map((d) => ({
                id: d.id,
                title: d.company,
                description: `${d.stage} · closes ${d.close}`,
                avatar: (
                  <Avatar size="sm">
                    <Avatar.Fallback>{d.initials}</Avatar.Fallback>
                  </Avatar>
                ),
                extra: <span className="text-sm font-semibold tabular-nums">{usd(d.value)}</span>,
              }))}
            />
          </Card.Content>
        </Card>
        <Card>
          <Card.Header className="flex-row items-center justify-between">
            <Card.Title>Activity</Card.Title>
            <Link href="/inbox" className="text-sm">
              Inbox
            </Link>
          </Card.Header>
          <Card.Content>
            <Timeline
              aria-label="Recent activity"
              items={[
                { id: 'a1', title: 'Globex moved to Negotiation', time: '12 min ago', color: 'accent', extra: <Chip size="sm" variant="soft">$84k</Chip> },
                { id: 'a2', title: 'Call with Initech procurement', description: 'Linh Pham · 30 min', time: '1 h ago' },
                { id: 'a3', title: 'Won: Soylent annual plan', time: '3 h ago', color: 'success', extra: <Chip size="sm" variant="soft" color="success">$46k</Chip> },
                { id: 'a4', title: 'Lost: Vandelay (price)', time: 'yesterday', color: 'danger' },
              ]}
            />
          </Card.Content>
        </Card>
      </div>
      <Card className="mt-4">
        <Card.Content>
          <RadarChart
            title="How each rep sells"
            description="Scores out of 100 from the last 50 deals, against the team average"
            axes={['Discovery', 'Demo', 'Negotiation', 'Speed', 'Follow-up', 'Win rate']}
            max={100}
            series={[
              { id: 'lp', name: 'Linh Pham', data: [88, 92, 71, 64, 90, 82] },
              { id: 'hl', name: 'Huy Le', data: [72, 70, 88, 81, 66, 74] },
              { id: 'avg', name: 'Team average', data: [74, 76, 72, 70, 71, 68], dashed: true, slot: 7 },
            ]}
          />
        </Card.Content>
      </Card>
    </AppLayout>
  )
}
