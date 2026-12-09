// Incidents: one ongoing (billing outage) and two resolved, told as timelines.
import type { IncidentEvent } from '../../domains/observability/incident-timeline/component'
import { ago } from './seed'

export interface Incident {
  id: string
  title: string
  severity: 'SEV-1' | 'SEV-2' | 'SEV-3'
  status: 'investigating' | 'mitigated' | 'resolved'
  services: string[]
  commander: { name: string; initials: string }
  started: Date
  summary: string
  events: IncidentEvent[]
}

const MAI = { name: 'Mai Tran', initials: 'MT' }
const DUC = { name: 'Duc Nguyen', initials: 'DN' }
const LINH = { name: 'Linh Pham', initials: 'LP' }
const BOT = { name: 'Acme monitors', initials: 'AM' }

export const incidents: Incident[] = [
  {
    id: 'INC-213',
    title: 'Billing unavailable',
    severity: 'SEV-1',
    status: 'investigating',
    services: ['billing', 'checkout'],
    commander: MAI,
    started: ago(7),
    summary: '100% of /charge requests fail with 502 since billing v5.0.3 rolled out. Checkout cannot take payments.',
    events: [
      { id: 'e1', kind: 'deploy', time: ago(9), title: 'billing v5.0.3 deployed', actor: { name: 'CI', initials: 'CI' } },
      { id: 'e2', kind: 'detected', time: ago(7), title: 'billing 5xx above 50%', actor: BOT },
      { id: 'e3', kind: 'alert', time: ago(7), title: 'Paged primary on-call (Mai Tran)' },
      { id: 'e4', kind: 'acknowledged', time: ago(4), title: 'Acknowledged', actor: MAI },
      { id: 'e5', kind: 'comment', time: ago(3), title: 'Note', actor: DUC, body: 'Started right after v5.0.3. Rolling back to v4.9 while we look at the connection pool change.' },
    ],
  },
  {
    id: 'INC-212',
    title: 'Checkout p95 above 600 ms',
    severity: 'SEV-2',
    status: 'resolved',
    services: ['checkout'],
    commander: LINH,
    started: ago(60 * 26),
    summary: 'ChargeCard span slowed down after a provider timeout change; reverted.',
    events: [
      { id: 'a1', kind: 'detected', time: ago(60 * 26), title: 'checkout p95 above SLO', actor: BOT },
      { id: 'a2', kind: 'acknowledged', time: ago(60 * 26 - 5), title: 'Acknowledged', actor: LINH },
      { id: 'a3', kind: 'rollback', time: ago(60 * 26 - 22), title: 'Reverted provider timeout', actor: DUC },
      { id: 'a4', kind: 'mitigated', time: ago(60 * 26 - 30), title: 'p95 back under 300 ms' },
      { id: 'a5', kind: 'resolved', time: ago(60 * 25), title: 'Resolved', actor: LINH },
    ],
  },
  {
    id: 'INC-209',
    title: 'Auth latency spike',
    severity: 'SEV-3',
    status: 'resolved',
    services: ['auth'],
    commander: DUC,
    started: ago(60 * 24 * 6),
    summary: 'A cold cache after a deploy; warmed up on its own.',
    events: [
      { id: 'b1', kind: 'detected', time: ago(60 * 24 * 6), title: 'auth p95 above 120 ms', actor: BOT },
      { id: 'b2', kind: 'acknowledged', time: ago(60 * 24 * 6 - 8), title: 'Acknowledged', actor: DUC },
      { id: 'b3', kind: 'resolved', time: ago(60 * 24 * 6 - 25), title: 'Resolved', actor: DUC },
    ],
  },
]
