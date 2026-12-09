import { useState } from 'react'
import { Alert, Button, Card, Checkbox, CheckboxGroup, Chip, Dropdown, FieldError, Form, Input, Label, ListBox, Modal, NumberField, Radio, RadioGroup, Select, Table, Tabs, TextField, toast } from '@heroui/react'
import { BellSlash, Plus } from '@gravity-ui/icons'
import { Popconfirm } from '../../../composites/popconfirm/component'
import { StatusDot } from '../../../composites/status-dot/component'
import { Result } from '../../../composites/result/component'
import { PageHeader } from '../../blocks/PageHeader'
import { relative } from '../../data/seed'
import { alerts as seed, type AlertEvent, type Severity } from '../../data/telemetry'
import { AppLayout } from '../../layout/AppLayout'

const SEV_STATUS: Record<Severity, 'danger' | 'warning' | 'accent'> = { critical: 'danger', warning: 'warning', info: 'accent' }

interface Rule {
  id: string
  name: string
  metric: string
  op: string
  threshold: number
  window: string
  severity: Severity
  channels: string[]
  enabled: boolean
}

const RULES: Rule[] = [
  { id: 'r1', name: 'High error rate', metric: 'error_rate', op: '>', threshold: 5, window: '5m', severity: 'critical', channels: ['pager', 'slack'], enabled: true },
  { id: 'r2', name: 'Latency SLO', metric: 'p95_latency', op: '>', threshold: 300, window: '10m', severity: 'warning', channels: ['slack'], enabled: true },
  { id: 'r3', name: 'Disk pressure', metric: 'disk_used', op: '>', threshold: 85, window: '15m', severity: 'warning', channels: ['email'], enabled: true },
  { id: 'r4', name: 'Certificate expiry', metric: 'cert_days_left', op: '<', threshold: 14, window: '1h', severity: 'info', channels: ['email'], enabled: false },
]

function RuleModal({ isOpen, onOpenChange, onCreate }: { isOpen: boolean; onOpenChange: (o: boolean) => void; onCreate: (r: Rule) => void }) {
  const [metric, setMetric] = useState<string>('error_rate')
  const [op, setOp] = useState<string>('>')
  const [windowV, setWindow] = useState<string>('5m')
  const [threshold, setThreshold] = useState(5)
  const [severity, setSeverity] = useState<Severity>('warning')
  const [channels, setChannels] = useState<string[]>(['slack'])
  const sel = (label: string, value: string, set: (v: string) => void, opts: string[]) => (
    <Select value={value} onChange={(k) => k && set(String(k))}>
      <Label>{label}</Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {opts.map((o) => (
            <ListBox.Item key={o} id={o} textValue={o}>
              {o}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  )
  return (
    <Modal>
      <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-lg">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>New alert rule</Modal.Heading>
            </Modal.Header>
            <Form
              onSubmit={(e) => {
                e.preventDefault()
                const name = String(new FormData(e.currentTarget).get('name'))
                onCreate({ id: `r${Date.now()}`, name, metric, op, threshold, window: windowV, severity, channels, enabled: true })
                toast.success(`Rule “${name}” created`)
                onOpenChange(false)
              }}
            >
              <Modal.Body className="flex flex-col gap-4">
                <TextField name="name" isRequired>
                  <Label>Name</Label>
                  <Input placeholder="Checkout error budget" />
                  <FieldError />
                </TextField>
                <div className="grid grid-cols-[2fr_1fr] gap-3">
                  {sel('Metric', metric, setMetric, ['error_rate', 'p95_latency', 'cpu_used', 'disk_used', 'cert_days_left'])}
                  {sel('Condition', op, setOp, ['>', '>=', '<', '<='])}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <NumberField value={threshold} onChange={setThreshold} minValue={0}>
                    <Label>Threshold</Label>
                    <NumberField.Group>
                      <NumberField.DecrementButton />
                      <NumberField.Input />
                      <NumberField.IncrementButton />
                    </NumberField.Group>
                  </NumberField>
                  {sel('For at least', windowV, setWindow, ['1m', '5m', '10m', '15m', '1h'])}
                </div>
                <RadioGroup value={severity} onChange={(v) => setSeverity(v as Severity)} orientation="horizontal">
                  <Label>Severity</Label>
                  {(['critical', 'warning', 'info'] as const).map((s) => (
                    <Radio key={s} value={s}>
                      <Radio.Content>
                        <Radio.Control>
                          <Radio.Indicator />
                        </Radio.Control>
                        <span className="capitalize">{s}</span>
                      </Radio.Content>
                    </Radio>
                  ))}
                </RadioGroup>
                <CheckboxGroup value={channels} onChange={setChannels}>
                  <Label>Notify</Label>
                  {[
                    ['pager', 'On-call pager'],
                    ['slack', 'Slack #incidents'],
                    ['email', 'Email'],
                  ].map(([v, l]) => (
                    <Checkbox key={v} value={v}>
                      <Checkbox.Content>
                        <Checkbox.Control>
                          <Checkbox.Indicator />
                        </Checkbox.Control>
                        {l}
                      </Checkbox.Content>
                    </Checkbox>
                  ))}
                </CheckboxGroup>
                <p className="rounded-lg bg-surface-secondary px-3 py-2 font-mono text-xs">
                  {metric} {op} {threshold} for {windowV} → {severity}
                </p>
              </Modal.Body>
              <Modal.Footer>
                <Button slot="close" variant="secondary">
                  Cancel
                </Button>
                <Button type="submit">Create rule</Button>
              </Modal.Footer>
            </Form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}

function AlertCard({ a, onChange }: { a: AlertEvent; onChange: (a: AlertEvent) => void }) {
  return (
    <Alert status={a.state === 'resolved' ? 'success' : SEV_STATUS[a.severity]}>
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title className="flex flex-wrap items-center gap-2">
          {a.title}
          <Chip size="sm" variant="soft">
            {a.service}
          </Chip>
          {a.state === 'acknowledged' && (
            <Chip size="sm" variant="soft" color="accent">
              acknowledged
            </Chip>
          )}
        </Alert.Title>
        <Alert.Description>
          {a.description}
          <span className="mt-1 block font-mono text-xs text-muted">
            {a.rule} · fired {relative(a.firedAt)}
          </span>
        </Alert.Description>
      </Alert.Content>
      {a.state !== 'resolved' && (
        <div className="flex shrink-0 flex-wrap gap-2">
          {a.state === 'firing' && (
            <Button size="sm" variant="tertiary" onPress={() => onChange({ ...a, state: 'acknowledged' })}>
              Acknowledge
            </Button>
          )}
          <Dropdown>
            <Button size="sm" variant="ghost" aria-label={`Silence ${a.title}`}>
              <BellSlash />
              Silence
            </Button>
            <Dropdown.Popover>
              <Dropdown.Menu aria-label="Silence for" onAction={(k) => toast(`${a.title} silenced for ${k}`)}>
                {['15 minutes', '1 hour', '4 hours', '1 day'].map((d) => (
                  <Dropdown.Item key={d} id={d} textValue={d}>
                    <Label>{d}</Label>
                  </Dropdown.Item>
                ))}
              </Dropdown.Menu>
            </Dropdown.Popover>
          </Dropdown>
          <Popconfirm title="Resolve this alert?" description="It reopens if the condition is still true." confirmLabel="Resolve" onConfirm={() => onChange({ ...a, state: 'resolved' })}>
            <Button size="sm" variant="ghost">
              Resolve
            </Button>
          </Popconfirm>
        </div>
      )}
    </Alert>
  )
}

/** Alert triage (firing / acknowledged / resolved) and rule management with a create form. */
export function Alerts() {
  const [list, setList] = useState(seed)
  const [rules, setRules] = useState(RULES)
  const [creating, setCreating] = useState(false)
  const update = (a: AlertEvent) => setList((l) => l.map((x) => (x.id === a.id ? a : x)))
  const by = (s: AlertEvent['state']) => list.filter((a) => a.state === s)
  const panel = (items: AlertEvent[], empty: string) =>
    items.length ? (
      <div className="flex flex-col gap-3">
        {items.map((a) => (
          <AlertCard key={a.id} a={a} onChange={update} />
        ))}
      </div>
    ) : (
      <Result status="success" title={empty} />
    )
  return (
    <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Alerts' }]}>
      <PageHeader
        pretitle="Observability"
        title="Alerts"
        description={`${by('firing').length} firing · ${by('acknowledged').length} acknowledged · ${rules.filter((r) => r.enabled).length} active rules`}
        actions={
          <Button onPress={() => setCreating(true)}>
            <Plus />
            New rule
          </Button>
        }
      />
      <Card>
        <Card.Content>
          <Tabs defaultSelectedKey="firing">
            <Tabs.ListContainer>
              <Tabs.List aria-label="Alert states">
                {[
                  ['firing', 'Firing', by('firing').length],
                  ['acknowledged', 'Acknowledged', by('acknowledged').length],
                  ['resolved', 'Resolved', by('resolved').length],
                  ['rules', 'Rules', rules.length],
                ].map(([id, l, n]) => (
                  <Tabs.Tab key={id} id={String(id)}>
                    {l}
                    <Chip size="sm" variant="soft" className="ms-1.5">
                      {n}
                    </Chip>
                    <Tabs.Indicator />
                  </Tabs.Tab>
                ))}
              </Tabs.List>
            </Tabs.ListContainer>
            <Tabs.Panel id="firing" className="pt-6">
              {panel(by('firing'), 'Nothing is firing')}
            </Tabs.Panel>
            <Tabs.Panel id="acknowledged" className="pt-6">
              {panel(by('acknowledged'), 'No acknowledged alerts')}
            </Tabs.Panel>
            <Tabs.Panel id="resolved" className="pt-6">
              {panel(by('resolved'), 'No resolved alerts yet')}
            </Tabs.Panel>
            <Tabs.Panel id="rules" className="pt-6">
              <Table variant="secondary">
                <Table.ScrollContainer>
                  <Table.Content aria-label="Alert rules" className="min-w-[720px]">
                    <Table.Header>
                      <Table.Column isRowHeader>Rule</Table.Column>
                      <Table.Column>Condition</Table.Column>
                      <Table.Column>Severity</Table.Column>
                      <Table.Column>Channels</Table.Column>
                      <Table.Column>Enabled</Table.Column>
                    </Table.Header>
                    <Table.Body>
                      {rules.map((r) => (
                        <Table.Row key={r.id} id={r.id}>
                          <Table.Cell className="font-medium">{r.name}</Table.Cell>
                          <Table.Cell className="font-mono text-xs">
                            {r.metric} {r.op} {r.threshold} for {r.window}
                          </Table.Cell>
                          <Table.Cell>
                            <StatusDot status={r.severity === 'critical' ? 'error' : r.severity === 'warning' ? 'warning' : 'info'} label={r.severity} size="sm" variant="badge" />
                          </Table.Cell>
                          <Table.Cell className="text-sm">{r.channels.join(', ')}</Table.Cell>
                          <Table.Cell>
                            <Checkbox aria-label={`Enable ${r.name}`} isSelected={r.enabled} onChange={(v) => setRules((l) => l.map((x) => (x.id === r.id ? { ...x, enabled: v } : x)))}>
                              <Checkbox.Content>
                                <Checkbox.Control>
                                  <Checkbox.Indicator />
                                </Checkbox.Control>
                              </Checkbox.Content>
                            </Checkbox>
                          </Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Content>
                </Table.ScrollContainer>
              </Table>
            </Tabs.Panel>
          </Tabs>
        </Card.Content>
      </Card>
      <RuleModal isOpen={creating} onOpenChange={setCreating} onCreate={(r) => setRules((l) => [...l, r])} />
    </AppLayout>
  )
}
