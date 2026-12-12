import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button, Card, Table, toast } from '@heroui/react'
import { ArrowDownToLine, CreditCard, Printer } from '@gravity-ui/icons'
import { StatusDot } from '../../composites/status-dot/component'
import { PaymentMethod } from '../../blocks/cart-summary/component'
import { Invoice as InvoiceDocument } from '../../blocks/invoice/component'
import { PageHeader } from '../../blocks/page-header/component'
import { PlanUsage } from '../../blocks/plan-usage/component'
import { PricingTable } from '../../blocks/pricing-table/component'
import { fmtDate, money } from '../data/seed'
import { invoices, plans } from '../data/workspace'
import { CopyField } from '../../composites/copy-button/component'
import { QRCode } from '../../composites/qr-code/component'
import { Watermark } from '../../composites/watermark/component'
import { AppLayout } from '../layout/AppLayout'
import { NotFoundPage } from './ErrorPages'

/** Billing: usage against limits, plan picker with yearly toggle, payment method, invoice history. */
export function Billing() {
  const navigate = useNavigate()
  const [plan, setPlan] = useState('team')
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('yearly')
  const [card, setCard] = useState('visa')
  const current = plans.find((p) => p.id === plan) ?? plans[1]
  return (
    <AppLayout crumbs={[{ label: 'Admin' }, { label: 'Billing' }]}>
      <PageHeader pretitle="Admin" title="Billing" description="Plan, usage and invoices for the Acme workspace." />
      <PlanUsage
        plan={{ name: current.name, price: `${money(Math.round(current.monthly * 0.8)).replace('.00', '')} / seat / month, billed yearly`, status: 'active' }}
        nextInvoice={`${money(4820)} on Jan 1, 2027`}
        usage={[
          { id: 'seats', label: 'Seats', value: 48, max: 60 },
          { id: 'logs', label: 'Logs', value: 812, max: 1000, unit: 'GB' },
          { id: 'dash', label: 'Dashboards', value: 31, max: current.id === 'starter' ? 3 : 50 },
        ]}
        onUpgrade={current.id === 'business' ? undefined : () => document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth' })}
        upgradeLabel="Compare plans"
      />

      <div id="plans" className="mt-6">
        <PricingTable
          heading="Plans"
          plans={plans}
          billing={billing}
          onBillingChange={setBilling}
          currentPlanId={plan}
          ctaLabel={(p, isCurrent) => (isCurrent ? 'Current plan' : `Switch to ${p.name}`)}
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
            <PaymentMethod
              value={card}
              onChange={setCard}
              options={[
                { id: 'visa', label: 'Visa •• 4242', description: 'Expires 08/28', icon: <CreditCard /> },
                { id: 'mc', label: 'Mastercard •• 5100', description: 'Expires 02/27', icon: <CreditCard /> },
              ]}
              onAdd={() => toast('Opens the payment provider’s secure form (not part of the demo)')}
            />
          </Card.Content>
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
      <Watermark
        text={inv.status === 'paid' ? 'PAID' : inv.status === 'refunded' ? 'REFUNDED' : 'DUE'}
        tone={inv.status === 'paid' ? 'success' : inv.status === 'refunded' ? 'muted' : 'danger'}
        fontSize={30}
        opacity={0.1}
        gap={[90, 110]}
      >
      <InvoiceDocument
        number={inv.id}
        status={inv.status === 'paid' ? 'paid' : inv.status === 'refunded' ? 'refunded' : 'due'}
        issued={fmtDate(inv.date)}
        from={{ name: 'Acme Console Inc.', lines: ['12 Nguyen Hue, District 1, Ho Chi Minh City'] }}
        to={{ name: 'Globex Corp.' }}
        lines={[
          { description: 'Team plan', quantity: 48, unitPrice: 39.2 },
          { description: 'Log ingestion over quota (GB)', quantity: 120, unitPrice: 2.5 },
          { description: 'Extra status pages', quantity: 2, unitPrice: 49 },
        ]}
        taxRate={0.1}
        taxLabel="VAT"
        note="Thank you for your business. Questions: billing@acme.io"
      />
      </Watermark>
      <Card className="mt-4">
        <Card.Content className="flex flex-row flex-wrap items-center gap-5">
          <QRCode value={`https://pay.acme.io/i/${inv.id}`} size={112} label={`QR code to pay invoice ${inv.id}`} />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="font-semibold">{inv.status === 'paid' ? 'Paid, thank you' : 'Pay from your phone'}</span>
            <span className="text-sm text-muted">Scan the code, or open the payment link. It works for card and bank transfer.</span>
            <CopyField aria-label="Payment link" value={`https://pay.acme.io/i/${inv.id}`} mono={false} className="mt-2 max-w-md" />
          </div>
        </Card.Content>
      </Card>
    </AppLayout>
  )
}
