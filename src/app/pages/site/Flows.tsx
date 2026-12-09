import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button, Card, Checkbox, CheckboxGroup, Description, FieldError, Form, Input, Label, ListBox, NumberField, Radio, RadioGroup, Select, Separator, Switch, Tag, TagGroup, TextField } from '@heroui/react'
import { Time } from '@internationalized/date'
import { CreditCard, FileText } from '@gravity-ui/icons'
import { Result } from '../../../composites/result/component'
import { Steps } from '../../../composites/steps/component'
import { TimePicker } from '../../../composites/time-picker/component'
import { plans } from '../../data/workspace'
import { SiteLayout } from '../../layout/SiteLayout'

const money = (v: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v)

function WizardFrame({ steps, current, title, children, footer }: { steps: string[]; current: number; title: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10">
      <Steps aria-label={`${title} progress`} current={current} items={steps.map((s) => ({ title: s }))} />
      <Card>
        <Card.Header>
          <Card.Title>{steps[current] ?? 'Done'}</Card.Title>
        </Card.Header>
        <Card.Content className="flex flex-col gap-5">{children}</Card.Content>
        <Card.Footer className="justify-between gap-2">{footer}</Card.Footer>
      </Card>
    </div>
  )
}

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
    <aside aria-label="Order summary" className="flex flex-col gap-2 rounded-2xl bg-surface-secondary p-4 text-sm">
      <span className="font-medium">
        {plan.name} · {seats} seats · {yearly ? 'yearly' : 'monthly'}
      </span>
      <span className="flex justify-between text-muted">
        <span>
          {money(unit)} × {seats} seats{yearly ? ' × 12 months' : ''}
        </span>
        <span className="tabular-nums">{money(subtotal)}</span>
      </span>
      <span className="flex justify-between text-muted">
        <span>Tax (10%)</span>
        <span className="tabular-nums">{money(tax)}</span>
      </span>
      <Separator />
      <span className="flex justify-between font-semibold">
        <span>Due today</span>
        <span className="tabular-nums">{money(subtotal + tax)}</span>
      </span>
    </aside>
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
        <WizardFrame
          title="Checkout"
          steps={STEPS}
          current={step}
          footer={
            <>
              <Button variant="secondary" onPress={() => (step ? setStep(step - 1) : navigate('/pricing'))}>
                {step ? 'Back' : 'Back to pricing'}
              </Button>
              {/* A fresh button per step: otherwise the click that leaves step 0 lands on step 1's submit button. */}
              <Button key={step} type={step === 1 ? 'submit' : 'button'} form={step === 1 ? 'billing-form' : undefined} onPress={step === 1 ? undefined : () => setStep(step + 1)}>
                {step === 2 ? `Pay ${money(subtotal + tax)}` : 'Continue'}
              </Button>
            </>
          }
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
            <Form
              id="billing-form"
              className="flex flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault()
                setCompany(String(new FormData(e.currentTarget).get('company')))
                setStep(2)
              }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField name="company" defaultValue={company} isRequired>
                  <Label>Company</Label>
                  <Input />
                  <FieldError />
                </TextField>
                <TextField name="vat">
                  <Label>VAT / tax ID</Label>
                  <Input placeholder="Optional" />
                </TextField>
              </div>
              <TextField name="email" type="email" defaultValue="billing@acme.io" isRequired>
                <Label>Billing email</Label>
                <Input />
                <Description>Invoices and receipts go here.</Description>
                <FieldError />
              </TextField>
              <div className="grid gap-4 sm:grid-cols-2">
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
              </div>
            </Form>
          )}
          {step === 2 && (
            <>
              <RadioGroup value={pay} onChange={setPay} aria-label="Payment method">
                {[
                  ['card', <CreditCard key="c" />, 'Visa •• 4242', 'The card on file for this workspace · expires 08/28'],
                  ['invoice', <FileText key="i" />, 'Pay by invoice', 'Net 30 by bank transfer · for 10 seats or more'],
                ].map(([id, icon, title, desc]) => (
                  <Radio key={String(id)} value={String(id)} isDisabled={id === 'invoice' && seats < 10} className="rounded-2xl border border-separator p-3 data-[selected=true]:border-accent">
                    <Radio.Content>
                      <Radio.Control>
                        <Radio.Indicator />
                      </Radio.Control>
                      <span className="flex items-center gap-2">
                        <span className="text-muted [&>svg]:size-4" aria-hidden>
                          {icon}
                        </span>
                        {title}
                      </span>
                    </Radio.Content>
                    <Description>{desc}</Description>
                  </Radio>
                ))}
              </RadioGroup>
              <p className="text-xs text-muted">This demo never asks for card numbers: new cards are added from Billing, through the payment provider’s own form.</p>
              {summary}
            </>
          )}
        </WizardFrame>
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
        <WizardFrame
          title="Onboarding"
          steps={STEPS}
          current={step}
          footer={
            <>
              <Button variant="secondary" isDisabled={step === 0} onPress={() => setStep(step - 1)}>
                Back
              </Button>
              <span className="flex gap-2">
                {step === 1 && (
                  <Button variant="ghost" onPress={() => setStep(2)}>
                    Skip
                  </Button>
                )}
                <Button isDisabled={!valid} onPress={() => setStep(step + 1)}>
                  {step === 3 ? 'Finish' : 'Continue'}
                </Button>
              </span>
            </>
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
        </WizardFrame>
      )}
    </SiteLayout>
  )
}
