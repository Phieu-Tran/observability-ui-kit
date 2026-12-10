import { useState } from 'react'
import { Button, Card, Checkbox, Chip, FieldError, Form, Input, Label, Modal, Table, Tabs, TextField, toast } from '@heroui/react'
import { Plus } from '@gravity-ui/icons'
import { StatusDot } from '../../../composites/status-dot/component'
import { Result } from '../../../composites/result/component'
import { AlertItem, AlertRuleForm, type AlertItemData, type AlertRule } from '../../../domains/observability/alert-list/component'
import { PageHeader } from '../../../blocks/page-header/component'
import { NOW } from '../../data/seed'
import { alerts as seed, type AlertEvent, type Severity } from '../../data/telemetry'
import { AppLayout } from '../../layout/AppLayout'


interface Rule {
  id: string
  name: string
  metric: string
  op: AlertRule['op']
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
  const [rule, setRule] = useState<AlertRule>({ metric: 'error_rate', op: '>', threshold: 5, window: '5m', severity: 'warning', channels: ['slack'] })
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
                onCreate({ id: `r${Date.now()}`, name, ...rule, enabled: true })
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
                <AlertRuleForm value={rule} onChange={setRule} />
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


/** Alert triage (firing / acknowledged / resolved) and rule management with a create form. */
export function Alerts() {
  const [list, setList] = useState(seed)
  const [rules, setRules] = useState(RULES)
  const [creating, setCreating] = useState(false)
  const update = (a: AlertItemData) => setList((l) => l.map((x) => (x.id === a.id ? { ...x, state: a.state } : x)))
  const by = (s: AlertEvent['state']) => list.filter((a) => a.state === s)
  const panel = (items: AlertEvent[], empty: string) =>
    items.length ? (
      <div className="flex flex-col gap-3">
        {items.map((a) => (
          <AlertItem key={a.id} alert={{ ...a, incidentHref: a.service === 'billing' && a.state !== 'resolved' ? '/observability/incidents/INC-213' : undefined }} onChange={update} now={NOW.getTime()} />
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
