import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button, Checkbox, CheckboxGroup, Description, FieldError, Input, Label, ListBox, NumberField, Select, Switch, Tag, TagGroup, TextField, toast } from '@heroui/react'
import { Time } from '@internationalized/date'
import { CreditCard, FileText, Globe, Persons, ShoppingCart, TrashBin } from '@gravity-ui/icons'
import { CartSummary, PaymentMethod } from '../../../blocks/cart-summary/component'
import { FormLayout, FormSection } from '../../../blocks/form-layout/component'
import { Wizard } from '../../../blocks/wizard/component'
import { EmptyBlock } from '../../../blocks/empty-block/component'
import { ProductGrid } from '../../../blocks/product-card/component'
import { PRODUCTS } from '../../../blocks/_demo/products'
import { toProduct } from './Shop'
import { Result } from '../../../composites/result/component'
import { Shape } from '../../../composites/shape/component'
import { TimePicker } from '../../../composites/time-picker/component'
import { plans } from '../../data/workspace'
import { SiteLayout } from '../../layout/SiteLayout'

const money = (v: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v)

/** Checkout: plan and seats, billing details, payment method (saved card or invoice), then confirmation. */
export function Checkout() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const plan = plans.find((p) => p.id === params.get('plan')) ?? plans[1]
  const [yearly, setYearly] = useState(params.get('yearly') !== 'false')
  const [seats, setSeats] = useState(12)
  const [step, setStep] = useState(0)
  const [pay, setPay] = useState('card')
  const [company, setCompany] = useState('Acme Inc.')
  const unit = yearly ? Math.round(plan.monthly * 0.8) : plan.monthly
  const months = yearly ? 12 : 1
  const subtotal = unit * seats * months
  const tax = Math.round(subtotal * 0.1 * 100) / 100
  const STEPS = ['Plan', 'Billing details', 'Payment', 'Done']

  const summary = (
    <CartSummary
      lines={[{ id: plan.id, label: `${plan.name} · ${seats} seats · ${yearly ? 'yearly' : 'monthly'}`, detail: `${money(unit)} × ${seats} seats${yearly ? ' × 12 months' : ''}`, amount: subtotal }]}
      tax={{ label: 'Tax (10%)', amount: tax }}
      totalLabel="Due today"
    />
  )

  return (
    <SiteLayout>
      {step === 3 ? (
        <div className="mx-auto max-w-xl px-4 py-16">
          <Result
            status="success"
            title={`Welcome to ${plan.name}`}
            description={`${company} now has ${seats} seats. A receipt for ${money(subtotal + tax)} is on its way.`}
            actions={<Button onPress={() => navigate('/billing')}>Go to billing</Button>}
          />
        </div>
      ) : (
        <div className="mx-auto max-w-3xl px-4 py-10">
        <Wizard
          aria-label="Checkout progress"
          steps={STEPS}
          current={step}
          onBack={() => (step ? setStep(step - 1) : navigate('/pricing'))}
          backLabel={step ? 'Back' : 'Back to pricing'}
          onNext={() => setStep(step + 1)}
          nextFormId={step === 1 ? 'billing-form' : undefined}
          nextLabel={step === 2 ? `Pay ${money(subtotal + tax)}` : 'Continue'}
        >
          {step === 0 && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <NumberField value={seats} onChange={setSeats} minValue={1} maxValue={500}>
                  <Label>Seats</Label>
                  <NumberField.Group>
                    <NumberField.DecrementButton />
                    <NumberField.Input />
                    <NumberField.IncrementButton />
                  </NumberField.Group>
                  <Description>People who can sign in. Status page viewers are free.</Description>
                </NumberField>
                <Switch isSelected={yearly} onChange={setYearly} className="self-center">
                  <Switch.Content>
                    <Switch.Control>
                      <Switch.Thumb />
                    </Switch.Control>
                    Bill yearly (save 20%)
                  </Switch.Content>
                </Switch>
              </div>
              {summary}
            </>
          )}
          {step === 1 && (
            <FormLayout
              id="billing-form"
              card={false}
              hideActions
              onSubmit={(data) => {
                setCompany(String(data.get('company')))
                setStep(2)
              }}
            >
              <FormSection title="Company" columns={2}>
                <TextField name="company" defaultValue={company} isRequired>
                  <Label>Company</Label>
                  <Input />
                  <FieldError />
                </TextField>
                <TextField name="vat">
                  <Label>VAT / tax ID</Label>
                  <Input placeholder="Optional" />
                </TextField>
                <TextField name="email" type="email" defaultValue="billing@acme.io" isRequired className="sm:col-span-2">
                  <Label>Billing email</Label>
                  <Input />
                  <Description>Invoices and receipts go here.</Description>
                  <FieldError />
                </TextField>
              </FormSection>
              <FormSection title="Address" columns={2}>
                <Select defaultValue="VN" isRequired fullWidth>
                  <Label>Country</Label>
                  <Select.Trigger>
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      {[
                        ['VN', 'Vietnam'],
                        ['JP', 'Japan'],
                        ['DE', 'Germany'],
                        ['US', 'United States'],
                      ].map(([id, name]) => (
                        <ListBox.Item key={id} id={id} textValue={name}>
                          {name}
                          <ListBox.ItemIndicator />
                        </ListBox.Item>
                      ))}
                    </ListBox>
                  </Select.Popover>
                </Select>
                <TextField name="city" defaultValue="Ho Chi Minh City" isRequired>
                  <Label>City</Label>
                  <Input />
                  <FieldError />
                </TextField>
              </FormSection>
            </FormLayout>
          )}
          {step === 2 && (
            <>
              <PaymentMethod
                value={pay}
                onChange={setPay}
                options={[
                  { id: 'card', label: 'Visa •• 4242', description: 'The card on file for this workspace · expires 08/28', icon: <CreditCard /> },
                  { id: 'invoice', label: 'Pay by invoice', description: 'Net 30 by bank transfer · for 10 seats or more', icon: <FileText />, isDisabled: seats < 10 },
                ]}
                note="This demo never asks for card numbers: new cards are added from Billing, through the payment provider’s own form."
              />
              {summary}
            </>
          )}
        </Wizard>
        </div>
      )}
    </SiteLayout>
  )
}

const SOURCES = [
  ['otel', 'OpenTelemetry', 'Traces, metrics and logs from any language'],
  ['prom', 'Prometheus', 'Scrape or remote-write your metrics'],
  ['k8s', 'Kubernetes', 'Cluster, node and pod health'],
  ['aws', 'AWS CloudWatch', 'Metrics and logs from your AWS accounts'],
  ['vercel', 'Vercel', 'Edge and function logs'],
] as const

/** First-run wizard: workspace, team invites, data sources and alert hours, then straight into the app. */
export function Onboarding() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('Acme')
  const [emails, setEmails] = useState<string[]>(['duc.do@acme.io', 'linh.bui@acme.io'])
  const [draft, setDraft] = useState('')
  const [sources, setSources] = useState<string[]>(['otel', 'k8s'])
  const [from, setFrom] = useState<Time | null>(new Time(22, 0))
  const [to, setTo] = useState<Time | null>(new Time(7, 0))
  const STEPS = ['Workspace', 'Invite your team', 'Connect data', 'Alerts']
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'workspace'
  const valid = [name.trim().length > 1, true, sources.length > 0, true][step]

  const addEmail = (e: KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === 'Enter' || e.key === ',') && draft.trim()) {
      e.preventDefault()
      const v = draft.trim().replace(/,$/, '')
      if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) && !emails.includes(v)) setEmails([...emails, v])
      setDraft('')
    }
  }

  return (
    <SiteLayout>
      {step === 4 ? (
        <div className="mx-auto max-w-xl px-4 py-16">
          <Result
            status="success"
            title={`${name} is ready`}
            description={`${emails.length} invitation${emails.length === 1 ? '' : 's'} sent · ${sources.length} data source${sources.length === 1 ? '' : 's'} connecting · quiet hours ${from?.toString().slice(0, 5)}–${to?.toString().slice(0, 5)}`}
            actions={
              <>
                <Button onPress={() => navigate('/')}>Open the dashboard</Button>
                <Button variant="secondary" onPress={() => navigate('/observability')}>
                  See observability
                </Button>
              </>
            }
          />
        </div>
      ) : (
        <div className="mx-auto max-w-3xl px-4 py-10">
        <Wizard
          aria-label="Onboarding progress"
          steps={STEPS}
          current={step}
          onBack={step ? () => setStep(step - 1) : undefined}
          onNext={() => setStep(step + 1)}
          isNextDisabled={!valid}
          extra={
            step === 1 && (
              <Button variant="ghost" onPress={() => setStep(2)}>
                Skip
              </Button>
            )
          }
        >
          {step === 0 && (
            <>
              <TextField value={name} onChange={setName} isRequired isInvalid={name.trim().length < 2}>
                <Label>Workspace name</Label>
                <Input />
                <Description>Your address will be {slug}.acme.io</Description>
                <FieldError>Use at least 2 characters.</FieldError>
              </TextField>
              <Select defaultValue="sg" fullWidth>
                <Label>Data region</Label>
                <Select.Trigger>
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    {[
                      ['sg', 'Singapore (ap-southeast-1)'],
                      ['fra', 'Frankfurt (eu-central-1)'],
                      ['iad', 'Virginia (us-east-1)'],
                    ].map(([id, l]) => (
                      <ListBox.Item key={id} id={id} textValue={l}>
                        {l}
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                    ))}
                  </ListBox>
                </Select.Popover>
              </Select>
            </>
          )}
          {step === 1 && (
            <>
              <TextField value={draft} onChange={setDraft}>
                <Label>Email addresses</Label>
                <Input placeholder="name@acme.io, then Enter" onKeyDown={addEmail} />
                <Description>Press Enter or comma after each address.</Description>
              </TextField>
              <TagGroup aria-label="Invitations" onRemove={(keys) => setEmails(emails.filter((e) => !keys.has(e)))}>
                <TagGroup.List className="flex flex-wrap gap-1.5" renderEmptyState={() => <span className="text-sm text-muted">Nobody yet</span>}>
                  {emails.map((e) => (
                    <Tag key={e} id={e} textValue={e}>
                      {e}
                      <Tag.RemoveButton aria-label={`Remove ${e}`} />
                    </Tag>
                  ))}
                </TagGroup.List>
              </TagGroup>
            </>
          )}
          {step === 2 && (
            <CheckboxGroup value={sources} onChange={setSources} isInvalid={!sources.length}>
              <Label>Where should Acme read from?</Label>
              <div className="grid gap-2 sm:grid-cols-2">
                {SOURCES.map(([id, l, d]) => (
                  <Checkbox key={id} value={id} className="rounded-2xl border border-separator p-3 data-[selected=true]:border-accent">
                    <Checkbox.Content>
                      <Checkbox.Control>
                        <Checkbox.Indicator />
                      </Checkbox.Control>
                      <span className="flex flex-col">
                        <span className="font-medium">{l}</span>
                        <span className="text-xs text-muted">{d}</span>
                      </span>
                    </Checkbox.Content>
                  </Checkbox>
                ))}
              </div>
              <FieldError>Pick at least one source.</FieldError>
            </CheckboxGroup>
          )}
          {step === 3 && (
            <>
              <p className="text-sm text-muted">Non-critical notifications wait until morning. Critical pages always ring the on-call person.</p>
              <div className="flex flex-wrap gap-4">
                <TimePicker label="Quiet from" value={from} onChange={setFrom} minuteStep={15} className="w-40" />
                <TimePicker label="Until" value={to} onChange={setTo} minuteStep={15} className="w-40" />
              </div>
            </>
          )}
        </Wizard>
        </div>
      )}
    </SiteLayout>
  )
}

interface CartItem {
  id: string
  name: string
  description: string
  unit: number
  unitLabel: string
  qty: number
  icon: ReactNode
}

const CART: CartItem[] = [
  { id: 'seats', name: 'Team seats', description: 'Named people who can sign in.', unit: 39, unitLabel: 'seat / month', qty: 12, icon: <Persons /> },
  { id: 'logs', name: 'Log retention pack', description: '+100 GB a month kept for 30 days.', unit: 60, unitLabel: 'pack / month', qty: 2, icon: <FileText /> },
  { id: 'status', name: 'Custom status page domain', description: 'status.yourcompany.com with TLS.', unit: 15, unitLabel: 'domain / month', qty: 1, icon: <Globe /> },
]

/** Cart: add-ons with quantities and remove, an order summary with a promo code, then on to checkout. */
export function Cart() {
  const navigate = useNavigate()
  const [items, setItems] = useState(CART)
  const setQty = (id: string, qty: number) => setItems((list) => list.map((i) => (i.id === id ? { ...i, qty } : i)))
  const remove = (id: string) => setItems((list) => list.filter((i) => i.id !== id))
  const [promo, setPromo] = useState(false)
  const subtotal = items.reduce((a, i) => a + i.unit * i.qty, 0)
  return (
    <SiteLayout>
      <div className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="mb-6 text-3xl font-semibold tracking-tight">Your cart</h1>
        {items.length === 0 ? (
          <EmptyBlock
            icon={<ShoppingCart />}
            title="Your cart is empty"
            description="Add seats or add-ons from the pricing page."
            actions={<Button onPress={() => navigate('/pricing')}>See pricing</Button>}
          />
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
            <ul className="flex flex-col divide-y divide-separator rounded-2xl border border-separator" aria-label="Items in your cart">
              {items.map((i) => (
                <li key={i.id} className="flex flex-wrap items-center gap-4 p-4">
                  <Shape color="accent">{i.icon}</Shape>
                  <span className="flex min-w-0 flex-1 basis-48 flex-col">
                    <span className="font-medium">{i.name}</span>
                    <span className="text-sm text-muted">{i.description}</span>
                    <span className="text-sm text-muted tabular-nums">
                      {money(i.unit)} per {i.unitLabel}
                    </span>
                  </span>
                  <div className="flex items-center gap-2">
                    <NumberField aria-label={`${i.name} quantity`} value={i.qty} onChange={(v) => setQty(i.id, v)} minValue={1} maxValue={500} className="w-32">
                      <NumberField.Group>
                        <NumberField.DecrementButton />
                        <NumberField.Input />
                        <NumberField.IncrementButton />
                      </NumberField.Group>
                    </NumberField>
                    <span className="w-20 text-end font-medium tabular-nums">{money(i.unit * i.qty)}</span>
                    <Button isIconOnly variant="tertiary" size="sm" aria-label={`Remove ${i.name}`} onPress={() => remove(i.id)}>
                      <TrashBin />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-3 lg:sticky lg:top-24">
              <CartSummary
                lines={items.map((i) => ({ id: i.id, label: i.name, detail: `${money(i.unit)} × ${i.qty}`, amount: i.unit * i.qty }))}
                discounts={promo ? [{ id: 'promo', label: 'ONCALL20 (20% off)', amount: -Math.round(subtotal * 0.2) }] : []}
                tax={{ label: 'Tax (10%)', amount: Math.round(subtotal * (promo ? 0.8 : 1) * 10) / 100 }}
                totalLabel="Total per month"
                onApplyPromo={(code) => {
                  if (code.trim().toUpperCase() !== 'ONCALL20') return 'That code is not valid. Try ONCALL20.'
                  setPromo(true)
                  return undefined
                }}
                note="Billed monthly. Change quantities any time; we prorate the difference."
              />
              <Button fullWidth onPress={() => navigate('/checkout')}>
                Continue to checkout
              </Button>
            </div>
          </div>
        )}
        <section aria-labelledby="store" className="mt-14 flex flex-col gap-4">
          <div className="flex items-end justify-between gap-4">
            <h2 id="store" className="text-xl font-semibold">
              From the Acme store
            </h2>
            <Button variant="ghost" onPress={() => navigate('/shop')}>
              Visit the store
            </Button>
          </div>
          <ProductGrid products={PRODUCTS.slice(0, 4).map(toProduct)} onAddToCart={(p) => toast.success(`${p.name} added`)} />
        </section>
      </div>
    </SiteLayout>
  )
}
