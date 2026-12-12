import { useState } from 'react'
import type { CompositeDoc } from '../../../composites/types'
import { AlertGroup, type AlertGroupAlert } from './component'

const NOW = new Date('2026-12-09T14:30:00+07:00').getTime()
const ago = (m: number) => new Date(NOW - m * 60_000).toISOString()
const PROBES: AlertGroupAlert[] = [
  { id: 'a', labels: { alertname: 'ProbeFailed', severity: 'critical', team: 'web', instance: 'https://billing.acme.io/health' }, summary: 'HTTP 502 from billing health check', startsAt: ago(12) },
  { id: 'b', labels: { alertname: 'ProbeFailed', severity: 'critical', team: 'web', instance: 'https://grafana.internal.acme.io' }, summary: 'TLS handshake fails: certificate expired', startsAt: ago(2 * 24 * 60) },
  { id: 'c', labels: { alertname: 'ProbeFailed', severity: 'critical', team: 'db', instance: 'sgp-pg-02:5432' }, summary: 'TCP 5432 refused', startsAt: ago(46), state: 'inhibited', reason: 'by PostgresqlDown on sgp-pg-02:9187' },
]
const HOURS = [0, 0, 1, 0, 0, 0, 2, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 5]

function Ackable() {
  const [acked, setAcked] = useState(false)
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <AlertGroup
        title="ProbeFailed"
        severity="critical"
        alerts={PROBES.map((a) => (acked && a.state !== 'inhibited' ? { ...a, state: 'silenced', reason: 'Mai Tran: ACK · ends in 60 m' } : a))}
        hideLabels={['alertname']}
        history={HOURS}
        onAck={() => setAcked(true)}
        onSilence={() => {}}
        now={NOW}
      />
      <p className="text-sm text-muted" aria-live="polite">{acked ? 'Acknowledged: a 1 hour silence in your name.' : 'Press Ack.'}</p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'alert-group',
  name: 'AlertGroup',
  group: 'Observability',
  description:
    'Alerts that share labels as one card: the shared labels sit in the footer, each alert shows only what differs, a 24-hour strip shows how often it fired. One click acknowledges the group with a short silence; silenced and inhibited alerts stay in view, dimmed, with the reason.',
  covers: ['karma (Alertmanager dashboard)', 'Alertmanager UI groups', 'Grafana alert groups'],
  builtFrom: ['Card', 'Chip', 'Button', 'Tooltip', 'StatusDot'],
  props: [
    {
      component: 'AlertGroup',
      rows: [
        { name: 'title', type: 'ReactNode', description: 'The alertname or the value the page groups by.' },
        { name: 'severity', type: '"critical" | "warning" | "info"', default: '"warning"', description: 'The worst in the group: the dot beside the title.' },
        { name: 'alerts', type: '{ id, labels, summary?, startsAt, state?, value?, activeAt?, for?, reason?, href? }[]', description: 'state "silenced" / "inhibited" dims the row and shows `reason`; "pending" (condition holds, `for` not reached) gets its own dot and is not counted as firing.' },
        { name: 'alerts[].value', type: 'ReactNode', description: 'The value that broke the rule, formatted ("97.3 %").' },
        { name: 'alerts[].for / activeAt', type: 'string | number / Date | string', description: 'The rule\'s hold time ("5m", "1h30m" or ms) and when the condition first held: a pending row shows "2 m / 5 m" and "fires in 3 m".' },
        { name: 'hideLabels', type: 'string[]', description: 'Labels never shown as pills (the grouping label, env).' },
        { name: 'history', type: 'number[]', description: '24 counts, oldest first: one cell per hour, one hue.' },
        { name: 'onAck / onSilence', type: '() => void', description: 'Ack: a short silence in one click. Silence: open your silence editor.' },
        { name: 'maxShown', type: 'number', default: '5', description: 'Alerts listed before "Show all".' },
        { name: 'now', type: 'number', description: 'For "47 m" ages; defaults to Date.now().' },
      ],
    },
  ],
  a11y: [
    'Pending is written next to its own dot; its time reads "pending for 2 m of 5 m". The value is read as "Value 97.3 %".',
    'Ack and Silence buttons are named after the group ("Acknowledge ProbeFailed for 1 hour").',
    'Silenced and inhibited are written next to a grey dot, not only shown by dimming; the history strip is an image with "fired N times in 24 hours".',
  ],
  demos: [
    { title: 'Ack a group', description: 'One alert is inhibited by another, so it stays dimmed.', Demo: Ackable },
    {
      title: 'Pending, values and how long',
      description: 'Two hosts fire, a third holds the condition but has not reached the rule\'s 5 minutes yet.',
      Demo: () => (
        <AlertGroup
          className="w-full max-w-xl"
          title="HostHighCpu"
          severity="warning"
          hideLabels={['alertname']}
          now={NOW}
          alerts={[
            { id: 'h1', labels: { alertname: 'HostHighCpu', team: 'platform', instance: 'sgp-app-01' }, summary: 'CPU above 90% for 5 minutes', value: '97.3 %', startsAt: ago(38), for: '5m' },
            { id: 'h2', labels: { alertname: 'HostHighCpu', team: 'platform', instance: 'sgp-app-04' }, summary: 'CPU above 90% for 5 minutes', value: '92.1 %', startsAt: ago(7), for: '5m' },
            { id: 'h3', labels: { alertname: 'HostHighCpu', team: 'platform', instance: 'sgp-app-07' }, value: '91.0 %', state: 'pending', startsAt: ago(2), for: '5m' },
          ]}
          onAck={() => {}}
        />
      ),
    },
    {
      title: 'One alert, no actions',
      Demo: () => (
        <AlertGroup
          className="w-full max-w-xl"
          title="RedisMemoryHigh"
          alerts={[{ id: 'r', labels: { severity: 'warning', team: 'platform', instance: 'sgp-pg-03:9121' }, summary: 'Redis uses 93% of maxmemory', startsAt: ago(64) }]}
          now={NOW}
        />
      ),
    },
  ],
}
