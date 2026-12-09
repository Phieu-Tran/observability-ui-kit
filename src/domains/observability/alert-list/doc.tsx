import { useState } from 'react'
import type { CompositeDoc } from '../../../composites/types'
import { AlertList, AlertRuleForm, type AlertItemData, type AlertRule } from './component'

const NOW = new Date(2026, 11, 9, 14, 30).getTime()
const ALERTS: AlertItemData[] = [
  { id: 'a1', title: 'Billing unavailable', description: '100% of /charge requests failing', severity: 'critical', service: 'billing', firedAt: new Date(NOW - 7 * 60000), state: 'firing', rule: 'error_rate > 5% for 5m', incidentHref: '#' },
  { id: 'a2', title: 'Checkout p95 above SLO', description: 'p95 612 ms (SLO 300 ms)', severity: 'warning', service: 'checkout', firedAt: new Date(NOW - 22 * 60000), state: 'acknowledged', rule: 'p95_latency > 300ms for 10m' },
  { id: 'a3', title: 'Auth latency back to normal', description: 'p95 < 120 ms for 15 minutes', severity: 'warning', service: 'auth', firedAt: new Date(NOW - 320 * 60000), state: 'resolved', rule: 'p95_latency > 120ms for 10m' },
]

function List() {
  const [list, setList] = useState(ALERTS)
  return <AlertList alerts={list} now={NOW} onChange={(a) => setList((l) => l.map((x) => (x.id === a.id ? a : x)))} />
}

function Rule() {
  const [rule, setRule] = useState<AlertRule>({ metric: 'p95_latency', op: '>', threshold: 300, window: '10m', severity: 'warning', channels: ['slack'] })
  return (
    <div className="w-full max-w-lg">
      <AlertRuleForm value={rule} onChange={setRule} />
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'alert-list',
  name: 'AlertList / AlertRuleForm',
  group: 'Observability',
  description: 'AlertList shows alerts worst first as HeroUI Alerts with acknowledge, silence and resolve (confirmed), plus a link to the incident. AlertRuleForm is the body of a rule editor with a live one-line summary.',
  covers: ['Grafana alert list', 'PagerDuty alerts', 'Prometheus Alertmanager rule editor'],
  builtFrom: ['Alert', 'Chip', 'Dropdown', 'Popconfirm', 'Select', 'NumberField', 'RadioGroup', 'CheckboxGroup'],
  props: [
    {
      component: 'AlertList / AlertItem',
      rows: [
        { name: 'alerts', type: '{ id, title, description, severity, service, firedAt, state, rule, incidentHref? }[]', description: 'Sorted firing → acknowledged → resolved, then by severity.' },
        { name: 'onChange', type: '(alert) => void', description: 'Called with the new state after an action.' },
        { name: 'empty / now', type: 'ReactNode / number', description: 'Empty state; a fixed clock for "fired 7 min ago".' },
      ],
    },
    {
      component: 'AlertRuleForm',
      rows: [
        { name: 'value / onChange', type: '{ metric, op, threshold, window, severity, channels }', description: 'Controlled rule.' },
        { name: 'metrics / windows / channels', type: 'string[] / string[] / [id, label][]', description: 'Options.' },
      ],
    },
  ],
  a11y: ['Alerts use HeroUI Alert (role and icon by severity); actions name their alert ("Silence Billing unavailable").', 'The rule summary is a polite live region.'],
  demos: [
    { title: 'Alert list', Demo: List },
    { title: 'Rule form', Demo: Rule },
  ],
}
