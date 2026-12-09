import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button, Card, Chip, Description, Label, Meter, Radio, RadioGroup, Separator, Switch, Table, toast } from '@heroui/react'
import { ArrowDownToLine, Check, CreditCard, Printer } from '@gravity-ui/icons'
import { DescriptionList } from '../../composites/description-list/component'
import { StatusDot } from '../../composites/status-dot/component'
import { Statistic } from '../../composites/statistic/component'
import { PageHeader } from '../blocks/PageHeader'
import { fmtDate, money } from '../data/seed'
import { invoices, plans } from '../data/workspace'
import { AppLayout } from '../layout/AppLayout'
import { NotFoundPage } from './ErrorPages'

function Pricing({ current, onChoose }: { current: string; onChoose: (id: string) => void }) {
  const [yearly, setYearly] = useState(true)
  return (
    <section aria-labelledby="plans" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="plans" className="text-lg font-semibold">
          Plans
        </h2>
        <Switch isSelected={yearly} onChange={setYearly}>
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            Bill yearly <Chip size="sm" variant="soft" color="success">save 20%</Chip>
          </Switch.Content>
        </Switch>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((p) => {
          const price = yearly ? Math.round(p.monthly * 0.8) : p.monthly
          const isCurrent = p.id === current
          return (
            <Card key={p.id} className={p.popular ? 'relative ring-2 ring-accent' : 'relative'}>
              {p.popular && (
                <Chip size="sm" color="accent" className="absolute end-4 top-4">
                  Most popular
                </Chip>
              )}
              <Card.Header>
                <Card.Title>{p.name}</Card.Title>
                <Card.Description>{p.desc}</Card.Description>
              </Card.Header>
              <Card.Content className="flex flex-col gap-4">
                <p className="flex items-baseline gap-1">
                  <span className="text-3xl font-semibold tabular-nums">{money(price).replace('.00', '')}</span>
                  <span className="text-sm text-muted">/ seat / month</span>
                </p>
                <ul className="flex flex-col gap-2 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="size-4 text-success" aria-hidden />
                      {f}
                    </li>
                  ))}
                </ul>
              </Card.Content>
              <Card.Footer>
                <Button fullWidth variant={isCurrent ? 'secondary' : p.popular ? 'primary' : 'tertiary'} isDisabled={isCurrent} onPress={() => onChoose(p.id)}>
                  {isCurrent ? 'Current plan' : `Switch to ${p.name}`}
                </Button>
              </Card.Footer>
            </Card>
          )
        })}
      </div>
    </section>
  )
}

/** Billing: usage against limits, plan picker with yearly toggle, payment method, invoice history. */
export function Billing() {
  const navigate = useNavigate()
  const [plan, setPlan] = useState('team')
  const [card, setCard] = useState('visa')
  return (
    <AppLayout crumbs={[{ label: 'Admin' }, { label: 'Billing' }]}>
      <PageHeader pretitle="Admin" title="Billing" description="Plan, usage and invoices for the Acme workspace." />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <Card.Content className="flex flex-col gap-2">
            <Statistic label="Next invoice" value={4820} format={{ style: 'currency', currency: 'USD' }} caption="on Jan 1, 2027" size="sm" />
          </Card.Content>
        </Card>
        <Card className="lg:col-span-2">
          <Card.Header>
            <Card.Title>Usage this period</Card.Title>
          </Card.Header>
          <Card.Content className="grid gap-4 sm:grid-cols-3">
            {[
              { label: 'Seats', value: 48, max: 60 },
              { label: 'Logs (GB)', value: 812, max: 1000 },
              { label: 'Dashboards', value: 31, max: 50 },
            ].map((u) => (
              <Meter key={u.label} value={u.value} maxValue={u.max} color={u.value / u.max > 0.8 ? 'warning' : 'accent'} valueLabel={`${u.value} / ${u.max}`}>
                <Label>{u.label}</Label>
                <Meter.Output />
                <Meter.Track>
                  <Meter.Fill />
                </Meter.Track>
              </Meter>
            ))}
          </Card.Content>
        </Card>
      </div>

      <div className="mt-6">
        <Pricing
          current={plan}
          onChoose={(id) => {
            setPlan(id)
            toast.success(`Plan changed to ${plans.find((p) => p.id === id)?.name}`)
          }}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card>
          <Card.Header>
            <Card.Title>Payment method</Card.Title>
          </Card.Header>
          <Card.Content>
            <RadioGroup value={card} onChange={setCard} aria-label="Payment method">
              {[
                ['visa', 'Visa •• 4242', 'Expires 08/28'],
                ['mc', 'Mastercard •• 5100', 'Expires 02/27'],
              ].map(([v, l, d]) => (
                <Radio key={v} value={v} className="rounded-xl border border-separator p-3 data-[selected=true]:border-accent">
                  <Radio.Content>
                    <Radio.Control>
                      <Radio.Indicator />
                    </Radio.Control>
                    <CreditCard className="size-4 text-muted" />
                    {l}
                  </Radio.Content>
                  <Description>{d}</Description>
                </Radio>
              ))}
            </RadioGroup>
          </Card.Content>
          <Card.Footer>
            <Button variant="secondary" size="sm">
              Add card
            </Button>
          </Card.Footer>
        </Card>
        <Card className="lg:col-span-2">
          <Card.Header>
            <Card.Title>Invoices</Card.Title>
          </Card.Header>
          <Card.Content>
            <Table variant="secondary">
              <Table.ScrollContainer>
                <Table.Content aria-label="Invoices" className="min-w-[480px]" onRowAction={(k) => navigate(`/billing/invoices/${k}`)}>
                  <Table.Header>
                    <Table.Column isRowHeader>Invoice</Table.Column>
                    <Table.Column>Date</Table.Column>
                    <Table.Column>Status</Table.Column>
                    <Table.Column className="text-end">Amount</Table.Column>
                  </Table.Header>
                  <Table.Body>
                    {invoices.map((i) => (
                      <Table.Row key={i.id} id={i.id}>
                        <Table.Cell className="font-mono text-xs">{i.id}</Table.Cell>
                        <Table.Cell className="text-sm">{fmtDate(i.date)}</Table.Cell>
                        <Table.Cell>
                          <StatusDot status={i.status === 'paid' ? 'success' : 'offline'} label={i.status} size="sm" variant="badge" />
                        </Table.Cell>
                        <Table.Cell className="text-end tabular-nums">{money(i.amount)}</Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table.Content>
              </Table.ScrollContainer>
            </Table>
          </Card.Content>
        </Card>
      </div>
    </AppLayout>
  )
}

/** Printable invoice (Tabler invoice). */
export function Invoice() {
  const { id } = useParams()
  const inv = invoices.find((i) => i.id === id)
  if (!inv) return <NotFoundPage />
  const lines = [
    { item: 'Team plan', qty: 48, unit: 39.2 },
    { item: 'Log ingestion over quota (GB)', qty: 120, unit: 2.5 },
    { item: 'Extra status pages', qty: 2, unit: 49 },
  ]
  const subtotal = lines.reduce((a, l) => a + l.qty * l.unit, 0)
  const tax = subtotal * 0.1
  return (
    <AppLayout crumbs={[{ label: 'Billing', to: '/billing' }, { label: inv.id }]}>
      <PageHeader
        pretitle="Invoice"
        title={inv.id}
        actions={
          <>
            <Button size="sm" variant="secondary" onPress={() => window.print()}>
              <Printer />
              Print
            </Button>
            <Button size="sm" onPress={() => toast('PDF download starts here')}>
              <ArrowDownToLine />
              Download PDF
            </Button>
          </>
        }
      />
      <Card className="mx-auto max-w-3xl">
        <Card.Content className="flex flex-col gap-8 p-8">
          <div className="flex flex-wrap justify-between gap-6">
            <div>
              <p className="text-lg font-semibold">Acme Console Inc.</p>
              <p className="text-sm text-muted">12 Nguyen Hue, District 1, Ho Chi Minh City</p>
            </div>
            <DescriptionList
              columns={1}
              size="sm"
              items={[
                { label: 'Issued', value: fmtDate(inv.date) },
                { label: 'Status', value: <StatusDot status="success" label={inv.status} size="sm" variant="badge" /> },
                { label: 'Billed to', value: 'Globex Corp.' },
              ]}
            />
          </div>
          <Table variant="secondary">
            <Table.ScrollContainer>
              <Table.Content aria-label="Invoice lines">
                <Table.Header>
                  <Table.Column isRowHeader>Item</Table.Column>
                  <Table.Column className="text-end">Qty</Table.Column>
                  <Table.Column className="text-end">Unit</Table.Column>
                  <Table.Column className="text-end">Amount</Table.Column>
                </Table.Header>
                <Table.Body>
                  {lines.map((l) => (
                    <Table.Row key={l.item}>
                      <Table.Cell>{l.item}</Table.Cell>
                      <Table.Cell className="text-end tabular-nums">{l.qty}</Table.Cell>
                      <Table.Cell className="text-end tabular-nums">{money(l.unit)}</Table.Cell>
                      <Table.Cell className="text-end tabular-nums">{money(l.qty * l.unit)}</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
          <div className="ms-auto flex w-64 flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Subtotal</span>
              <span className="tabular-nums">{money(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">VAT 10%</span>
              <span className="tabular-nums">{money(tax)}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-base font-semibold">
              <span>Total</span>
              <span className="tabular-nums">{money(subtotal + tax)}</span>
            </div>
          </div>
          <p className="text-center text-xs text-muted">Thank you for your business. Questions: billing@acme.io</p>
        </Card.Content>
      </Card>
    </AppLayout>
  )
}
