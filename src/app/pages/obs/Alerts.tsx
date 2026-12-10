import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { Key } from '@heroui/react'
import { Alert, Button, Card, Checkbox, Chip, FieldError, Form, Input, Label, ListBox, Modal, SearchField, Select, Switch, Table, Tabs, TextField, toast } from '@heroui/react'
import { BellSlash, Plus } from '@gravity-ui/icons'
import { StatusDot } from '../../../composites/status-dot/component'
import { Result } from '../../../composites/result/component'
import { AlertGroup, type AlertGroupAlert } from '../../../domains/observability/alert-group/component'
import { AlertRuleForm, type AlertRule } from '../../../domains/observability/alert-list/component'
import { PageHeader } from '../../../blocks/page-header/component'
import { AM_ALERTS, hourly, SILENCES, WATCHDOG_LAST_SEEN_SEC, type AmAlert, type Matcher, type Silence } from '../../data/alertmanager'
import { infraHosts } from '../../data/infra'
import { NOW } from '../../data/seed'
import type { Severity } from '../../data/telemetry'
import { AppLayout } from '../../layout/AppLayout'
import { AlertHistory } from './alerts/history'
import { matches, ME, rel, SilenceModal, SilenceTable } from './alerts/silences'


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


const GROUP_BY = ['alertname', 'instance', 'team', 'severity'] as const
const SPLIT_BY = ['none', 'team', 'severity'] as const
type GroupBy = (typeof GROUP_BY)[number]
type SplitBy = (typeof SPLIT_BY)[number]
const SEV_RANK: Record<string, number> = { critical: 0, warning: 1, info: 2 }
const HOSTS = new Set(infraHosts.map((h) => h.id))
const NO_MATCHERS: Matcher[] = []

/** Where an alert's object lives: the host page, or the endpoint. */
const hrefOf = (l: Record<string, string>) => {
  const i = l.instance ?? ''
  if (i.startsWith('http')) return `/observability/endpoints?target=${encodeURIComponent(i)}`
  const host = i.split(':')[0]
  return HOSTS.has(host) ? `/observability/hosts/${host}${l.job ? `?tab=${l.job === 'node' ? 'system' : l.job}` : ''}` : undefined
}

/** Free text, or label=value pairs that must all match. */
function filterBy(q: string) {
  const pairs = [...q.matchAll(/(\w+)=("[^"]*"|\S+)/g)].map((m) => [m[1], m[2].replace(/"/g, '')] as const)
  const text = q.replace(/(\w+)=("[^"]*"|\S+)/g, '').trim().toLowerCase()
  return (a: AmAlert) => pairs.every(([k, v]) => a.labels[k] === v) && (!text || `${Object.values(a.labels).join(' ')} ${a.annotations.summary ?? ''}`.toLowerCase().includes(text))
}

function MiniSelect<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <Select value={value} onChange={(k: Key | null) => k && onChange(String(k) as T)} className="w-36">
      <Label className="text-xs text-muted">{label}</Label>
      <Select.Trigger className="h-8 min-h-8 text-xs">
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {options.map((o) => (
            <ListBox.Item key={o} id={o} textValue={o}>
              {o}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  )
}

/**
 * Alert triage on Alertmanager (karma): alerts grouped by a label, one-click Ack as a short silence, silenced and
 * inhibited alerts kept in view, silences, state history, rules; a banner when the Watchdog alert stops arriving.
 */
export function Alerts() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') ?? 'firing'
  const [silences, setSilences] = useState<Silence[]>(SILENCES)
  const [rules, setRules] = useState(RULES)
  const [creating, setCreating] = useState(false)
  const [editor, setEditor] = useState<Matcher[] | null>(null)
  const [q, setQ] = useState(params.get('q') ?? '')
  const [groupBy, setGroupBy] = useState<GroupBy>('alertname')
  const [splitBy, setSplitBy] = useState<SplitBy>('none')
  const [muted, setMuted] = useState(true)
  const watchdogLost = params.get('watchdog') === 'missing'

  // Silences decide which alerts are muted; inhibitions come from Alertmanager as they are.
  const live = silences.filter((s) => s.status.state === 'active')
  const alerts = useMemo(
    () =>
      AM_ALERTS.filter((a) => a.labels.alertname !== 'Watchdog').map((a) => {
        const silencedBy = live.filter((s) => matches(a.labels, s.matchers)).map((s) => s.id)
        return { ...a, status: { ...a.status, silencedBy, state: silencedBy.length || a.status.inhibitedBy.length ? 'suppressed' : 'active' } } as AmAlert
      }),
    [live],
  )
  const byFp = new Map(AM_ALERTS.map((a) => [a.fingerprint, a]))
  const firing = alerts.filter((a) => a.status.state === 'active').length
  const silenced = alerts.filter((a) => a.status.silencedBy.length).length
  const inhibited = alerts.filter((a) => !a.status.silencedBy.length && a.status.inhibitedBy.length).length

  const shown = alerts.filter(filterBy(q)).filter((a) => muted || a.status.state === 'active')
  const keyOf = (a: AmAlert, by: string) => a.labels[by] ?? (by === 'instance' ? a.labels.domain ?? a.labels.cluster ?? '(none)' : '(none)')
  const groupsOf = (list: AmAlert[]) => {
    const m = new Map<string, AmAlert[]>()
    list.forEach((a) => m.set(keyOf(a, groupBy), [...(m.get(keyOf(a, groupBy)) ?? []), a]))
    const sev = (l: AmAlert[]) => Math.min(...l.map((a) => SEV_RANK[a.labels.severity] ?? 3))
    const act = (l: AmAlert[]) => l.filter((a) => a.status.state === 'active').length
    return [...m.entries()].sort(([, a], [, b]) => Number(act(b) > 0) - Number(act(a) > 0) || sev(a) - sev(b) || act(b) - act(a))
  }
  const sections: [string, AmAlert[]][] = splitBy === 'none' ? [['', shown]] : [...new Set(shown.map((a) => keyOf(a, splitBy)))].sort().map((v) => [v, shown.filter((a) => keyOf(a, splitBy) === v)])

  const ack = (key: string, list: AmAlert[]) => {
    const ms: Matcher[] = [{ name: groupBy, value: key, isRegex: false, isEqual: true }]
    if (groupBy !== 'alertname' && new Set(list.map((a) => a.labels.alertname)).size === 1) ms.push({ name: 'alertname', value: list[0].labels.alertname, isRegex: false, isEqual: true })
    setSilences((l) => [{ id: `ack${Date.now().toString(16)}`, matchers: ms, startsAt: NOW.toISOString(), endsAt: new Date(NOW.getTime() + 3_600_000).toISOString(), createdBy: ME, comment: `ACK by ${ME}`, status: { state: 'active' } }, ...l])
    toast.success(`${key} acknowledged for 1 hour`, { description: 'A silence was created in your name. Expire it under Silences.' })
  }
  const toItem = (a: AmAlert): AlertGroupAlert => {
    const sil = silences.find((s) => a.status.silencedBy.includes(s.id))
    const inh = a.status.inhibitedBy.map((f) => byFp.get(f)).filter(Boolean) as AmAlert[]
    return {
      id: a.fingerprint,
      labels: a.labels,
      summary: a.annotations.summary,
      startsAt: a.startsAt,
      href: hrefOf(a.labels),
      state: sil ? 'silenced' : inh.length ? 'inhibited' : 'active',
      reason: sil ? `${sil.createdBy}: ${sil.comment} · ends ${rel(sil.endsAt)}` : inh.length ? `by ${inh.map((x) => `${x.labels.alertname} on ${x.labels.instance}`).join(', ')}` : undefined,
    }
  }
  const setTab = (k: Key) =>
    setParams((p) => {
      const n = new URLSearchParams(p)
      if (k === 'firing') n.delete('tab')
      else n.set('tab', String(k))
      return n
    })

  return (
    <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Alerts' }]}>
      <PageHeader
        pretitle="Observability"
        title="Alerts"
        description={`${firing} firing · ${silenced} silenced · ${inhibited} inhibited · from Alertmanager`}
        actions={
          <>
            <Button variant="secondary" onPress={() => setEditor([])}>
              <BellSlash />
              New silence
            </Button>
            <Button onPress={() => setCreating(true)}>
              <Plus />
              New rule
            </Button>
          </>
        }
      />
      {/* Dead man's switch: the Watchdog alert always fires; if it stops arriving, nothing else will either. */}
      {watchdogLost ? (
        <Alert status="danger" className="mb-4">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>No Watchdog alert for 12 minutes</Alert.Title>
            <Alert.Description>The always-firing Watchdog stopped arriving: Prometheus, Alertmanager or the route to Telegram is broken, so this page and your pager may be missing alerts.</Alert.Description>
          </Alert.Content>
        </Alert>
      ) : (
        <p className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted">
          <StatusDot status="info" label="Alert pipeline OK" size="sm" pulse={false} />
          <span>Watchdog arrived {WATCHDOG_LAST_SEEN_SEC} s ago · Prometheus → Alertmanager → Telegram</span>
        </p>
      )}
      <Card>
        <Card.Content>
          <Tabs selectedKey={tab} onSelectionChange={setTab}>
            <Tabs.ListContainer>
              <Tabs.List aria-label="Alert views">
                {[
                  ['firing', 'Alerts', firing],
                  ['silences', 'Silences', live.length],
                  ['history', 'History', null],
                  ['rules', 'Rules', rules.length],
                ].map(([id, l, n]) => (
                  <Tabs.Tab key={id} id={String(id)}>
                    {l}
                    {n !== null && (
                      <Chip size="sm" variant="soft" className="ms-1.5">
                        {n}
                      </Chip>
                    )}
                    <Tabs.Indicator />
                  </Tabs.Tab>
                ))}
              </Tabs.List>
            </Tabs.ListContainer>
            <Tabs.Panel id="firing" className="flex flex-col gap-4 pt-6">
              <div className="flex flex-wrap items-end gap-3">
                <SearchField aria-label="Filter alerts" value={q} onChange={setQ} className="min-w-64 flex-1">
                  <SearchField.Group>
                    <SearchField.SearchIcon />
                    <SearchField.Input placeholder="team=db severity=critical, or any text" />
                    <SearchField.ClearButton />
                  </SearchField.Group>
                </SearchField>
                <MiniSelect label="Group by" value={groupBy} options={GROUP_BY} onChange={setGroupBy} />
                <MiniSelect label="Split by" value={splitBy} options={SPLIT_BY} onChange={setSplitBy} />
                <Switch isSelected={muted} onChange={setMuted} className="pb-1.5">
                  <Switch.Content>
                    <Switch.Control>
                      <Switch.Thumb />
                    </Switch.Control>
                    Show silenced and inhibited
                  </Switch.Content>
                </Switch>
              </div>
              {shown.length === 0 ? (
                <Result status="success" title="Nothing is firing" description={q ? 'Nothing matches this filter.' : undefined} />
              ) : (
                sections.map(([title, list]) => (
                  <section key={title || 'all'} aria-label={title ? `${splitBy} ${title}` : 'Alert groups'} className="flex flex-col gap-3">
                    {title && (
                      <h2 className="flex items-center gap-2 text-sm font-medium">
                        <span className="text-muted">{splitBy}</span> {title}
                        <Chip size="sm" variant="soft">
                          {list.length}
                        </Chip>
                      </h2>
                    )}
                    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-3 xl:grid-cols-2">
                      {groupsOf(list).map(([key, items]) => (
                        <AlertGroup
                          key={key}
                          title={groupBy === 'alertname' ? key : `${groupBy}=${key}`}
                          severity={(['critical', 'warning', 'info'] as const)[Math.min(...items.map((a) => SEV_RANK[a.labels.severity] ?? 2))]}
                          alerts={items.map(toItem)}
                          hideLabels={['env', groupBy]}
                          history={groupBy === 'alertname' ? hourly(key) : undefined}
                          onAck={() => ack(key, items)}
                          onSilence={() => setEditor([{ name: groupBy, value: key, isRegex: false, isEqual: true }])}
                          now={NOW.getTime()}
                        />
                      ))}
                    </div>
                  </section>
                ))
              )}
            </Tabs.Panel>
            <Tabs.Panel id="silences" className="pt-6">
              <SilenceTable
                silences={silences}
                alerts={AM_ALERTS}
                onExpire={(id) => {
                  setSilences((l) => l.map((s) => (s.id === id ? { ...s, endsAt: NOW.toISOString(), status: { state: 'expired' } } : s)))
                  toast('Silence expired: its alerts notify again')
                }}
                onRecreate={(s) => setEditor(s.matchers)}
              />
            </Tabs.Panel>
            <Tabs.Panel id="history" className="pt-6">
              <AlertHistory />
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
      <SilenceModal
        isOpen={editor !== null}
        onOpenChange={(o) => !o && setEditor(null)}
        initial={editor ?? NO_MATCHERS}
        alerts={AM_ALERTS}
        onCreate={(sl) => {
          setSilences((l) => [sl, ...l])
          toast.success('Silence created', { description: sl.matchers.map((m) => `${m.name}=${m.value}`).join(', ') })
        }}
      />
    </AppLayout>
  )
}
