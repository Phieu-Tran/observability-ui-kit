import { useState } from 'react'
import { Button, Card, Form, Input, Label, Link, TextField, toast } from '@heroui/react'
import { Banner } from '../../../composites/banner/component'
import { ChartLegend } from '../../../composites/chart-legend/component'
import { ThemeSwitcher } from '../../../composites/theme-switcher/component'
import { Timeline } from '../../../composites/timeline/component'
import { TimeSeriesChart } from '../../../domains/observability/time-series-chart/component'
import { ServiceState, UptimeBar } from '../../blocks/ObsBits'
import { relative } from '../../data/seed'
import { axis, serviceMetric, services } from '../../data/telemetry'
import { activity } from '../../data/workspace'

/** Public status page (no app chrome): overall banner, 90-day uptime per service, incident history, subscribe. */
export function StatusPage() {
  const [subscribed, setSubscribed] = useState(false)
  const outage = services.some((s) => s.status === 'outage')
  const degraded = services.some((s) => s.status === 'degraded')
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10">
        <header className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold text-foreground no-underline">
            <span className="flex size-7 items-center justify-center rounded-lg bg-accent text-sm text-accent-foreground">A</span>
            Acme status
          </Link>
          <ThemeSwitcher variant="toggle" />
        </header>
        <Banner rounded tone={outage ? 'danger' : degraded ? 'warning' : 'success'} title={outage ? 'Partial outage' : degraded ? 'Degraded performance' : 'All systems operational'}>
          {outage ? 'Billing is unavailable. Payments are queued and will be retried.' : 'Updated every minute.'}
        </Banner>
        <Card>
          <Card.Header className="flex flex-row flex-wrap items-center justify-between gap-2">
            <Card.Title>Last 90 days</Card.Title>
            {/* What each day's cell means: the bars below carry no labels of their own. */}
            <ChartLegend
              shape="square"
              items={[
                { id: 'up', name: 'Operational', color: 'var(--success)' },
                { id: 'partial', name: 'Degraded', color: 'var(--warning)' },
                { id: 'down', name: 'Down', color: 'var(--danger)' },
              ]}
            />
          </Card.Header>
          <Card.Content className="flex flex-col divide-y divide-separator">
            {services.map((s) => (
              <section key={s.id} className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0" aria-label={s.name}>
                <div className="flex items-center justify-between">
                  <h2 className="font-medium">{s.name}</h2>
                  <ServiceState status={s.status} />
                </div>
                <UptimeBar service={s} />
              </section>
            ))}
          </Card.Content>
        </Card>
        <Card>
          <Card.Content>
            {/* Better Stack / Uptime Kuma: response time next to uptime, measured from outside. */}
            <TimeSeriesChart
              title="Response time"
              description="Last 24 hours, p95 from our probes in 3 regions"
              unit="ms"
              height={200}
              labels={axis('24h')}
              series={['api-gateway', 'checkout', 'auth'].map((id) => ({ id, name: id, slot: services.findIndex((x) => x.id === id), data: serviceMetric(id, 'p95', '24h') }))}
            />
          </Card.Content>
        </Card>
        <Card>
          <Card.Header>
            <Card.Title>Past incidents</Card.Title>
          </Card.Header>
          <Card.Content>
            <Timeline
              items={[
                { id: 'i1', time: 'Today, 14:23', title: 'Billing unavailable', description: 'Investigating — card processor returning 502.', color: 'danger' },
                { id: 'i2', time: 'Today, 12:58', title: 'Checkout latency elevated', description: 'Monitoring after rollback of v2.14.0.', color: 'warning' },
                ...activity.filter((a) => a.kind === 'deploy').map((a) => ({ id: a.id, time: relative(a.time), title: `Maintenance: ${a.target}`, description: 'Completed without impact.', color: 'success' as const })),
              ]}
            />
          </Card.Content>
        </Card>
        <Card>
          <Card.Content>
            {subscribed ? (
              <p className="text-sm">You will get an email when an incident is opened or resolved.</p>
            ) : (
              <Form
                className="flex flex-wrap items-end gap-3"
                onSubmit={(e) => {
                  e.preventDefault()
                  setSubscribed(true)
                  toast.success('Subscribed to status updates')
                }}
              >
                <TextField name="email" type="email" isRequired className="min-w-64 flex-1">
                  <Label>Get incident updates by email</Label>
                  <Input placeholder="you@company.com" />
                </TextField>
                <Button type="submit">Subscribe</Button>
              </Form>
            )}
          </Card.Content>
        </Card>
        <p className="text-center text-xs text-muted">
          Powered by Acme Console · <Link href="/">Back to the app</Link>
        </p>
      </div>
    </main>
  )
}
