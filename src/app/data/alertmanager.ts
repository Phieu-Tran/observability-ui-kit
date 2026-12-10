// Alertmanager data for the Alerts page, shaped like its v2 API (/api/v2/alerts, /api/v2/silences) so real data can
// replace the mocks. The alerts come from the same situation the exporter pages show (sgp-pg-02 down, Kafka lag…).
import { NOW } from './seed'

export interface AmAlert {
  fingerprint: string
  labels: Record<string, string>
  annotations: { summary?: string; description?: string; runbook_url?: string }
  /** ISO time the alert started firing. */
  startsAt: string
  status: { state: 'active' | 'suppressed' | 'unprocessed'; silencedBy: string[]; inhibitedBy: string[] }
}

export interface Matcher {
  name: string
  value: string
  isRegex: boolean
  isEqual: boolean
}

export interface Silence {
  id: string
  matchers: Matcher[]
  startsAt: string
  endsAt: string
  createdBy: string
  comment: string
  status: { state: 'active' | 'pending' | 'expired' }
}

const min = (m: number) => new Date(NOW.getTime() - m * 60_000).toISOString()
const inMin = (m: number) => new Date(NOW.getTime() + m * 60_000).toISOString()

let n = 0
const alert = (labels: Record<string, string>, summary: string, startedMinAgo: number, status: Partial<AmAlert['status']> = {}): AmAlert => ({
  fingerprint: `fp${(++n).toString(16).padStart(4, '0')}`,
  labels: { env: 'prod', ...labels },
  annotations: { summary, runbook_url: `https://runbooks.acme.io/${labels.alertname}` },
  startsAt: min(startedMinAgo),
  status: { state: status.silencedBy?.length || status.inhibitedBy?.length ? 'suppressed' : 'active', silencedBy: [], inhibitedBy: [], ...status },
})

export const SILENCES: Silence[] = [
  {
    id: 'a1f3c2d4-ack',
    matchers: [
      { name: 'alertname', value: 'WindowsServiceStopped', isRegex: false, isEqual: true },
      { name: 'instance', value: 'hcm-win-02:9182', isRegex: false, isEqual: true },
    ],
    startsAt: min(18),
    endsAt: inMin(42),
    createdBy: 'Mai Tran',
    comment: 'ACK: print spooler disabled on purpose, ticket OPS-412',
    status: { state: 'active' },
  },
  {
    id: 'b7e1a9f0-maint',
    matchers: [{ name: 'instance', value: 'sgp-vm-08:.*', isRegex: true, isEqual: true }],
    startsAt: min(95),
    endsAt: inMin(85),
    createdBy: 'Tuan Le',
    comment: 'Maintenance: NTP source change on sgp-vm-08',
    status: { state: 'active' },
  },
  {
    id: 'c2d8e3b1-next',
    matchers: [
      { name: 'cluster', value: 'es-logs', isRegex: false, isEqual: true },
      { name: 'severity', value: 'warning', isRegex: false, isEqual: true },
    ],
    startsAt: inMin(9 * 60),
    endsAt: inMin(11 * 60),
    createdBy: 'Tuan Le',
    comment: 'Planned: OpenSearch rolling upgrade tonight 23:30–01:30',
    status: { state: 'pending' },
  },
  {
    id: 'd9a4f6c7-old',
    matchers: [{ name: 'alertname', value: 'PostgresqlTooManyConnections', isRegex: false, isEqual: true }],
    startsAt: min(6 * 60),
    endsAt: min(25),
    createdBy: 'Linh Pham',
    comment: 'ACK during billing batch',
    status: { state: 'expired' },
  },
  {
    id: 'e5b2c8a3-old',
    matchers: [{ name: 'alertname', value: 'KafkaConsumerGroupLag', isRegex: false, isEqual: true }],
    startsAt: min(26 * 60),
    endsAt: min(20 * 60),
    createdBy: 'Mai Tran',
    comment: 'search-indexer reindex',
    status: { state: 'expired' },
  },
]

export const AM_ALERTS: AmAlert[] = [
  alert({ alertname: 'PostgresqlDown', severity: 'critical', team: 'db', instance: 'sgp-pg-02:9187', job: 'postgres' }, 'PostgreSQL on sgp-pg-02 is not answering', 47),
  alert({ alertname: 'SystemdUnitFailed', severity: 'warning', team: 'db', instance: 'sgp-pg-02:9100', job: 'node', name: 'postgresql@17-main.service' }, 'postgresql@17-main.service failed', 46, { inhibitedBy: ['fp0001'] }),
  alert({ alertname: 'SystemdUnitFailed', severity: 'warning', team: 'platform', instance: 'sgp-k8s-07:9100', job: 'node', name: 'kubelet.service' }, 'kubelet.service failed', 132),
  alert({ alertname: 'SystemdUnitFailed', severity: 'warning', team: 'platform', instance: 'fra-vm-05:9100', job: 'node', name: 'logrotate.service' }, 'logrotate.service failed', 610),
  alert({ alertname: 'PostgresqlTooManyConnections', severity: 'warning', team: 'db', instance: 'sgp-pg-01:9187', job: 'postgres' }, '86% of max_connections in use', 22),
  alert({ alertname: 'RedisMemoryHigh', severity: 'warning', team: 'platform', instance: 'sgp-pg-03:9121', job: 'redis' }, 'Redis uses 93% of maxmemory', 64),
  alert({ alertname: 'KafkaConsumerGroupLag', severity: 'critical', team: 'search', instance: 'sgp-vm-01:9308', job: 'kafka', consumergroup: 'search-indexer', topic: 'catalog-updates' }, 'search-indexer is 197K messages behind on catalog-updates', 88),
  alert({ alertname: 'ElasticsearchClusterYellow', severity: 'warning', team: 'platform', instance: 'sgp-vm-02:9114', job: 'elasticsearch', cluster: 'es-logs' }, 'es-logs has unassigned replica shards', 240),
  alert({ alertname: 'GraylogJournalFilling', severity: 'warning', team: 'platform', instance: 'sgp-vm-04:9833', job: 'graylog' }, 'Journal at 63%: output is falling behind', 31),
  alert({ alertname: 'ProbeFailed', severity: 'critical', team: 'web', instance: 'https://billing.acme.io/health', job: 'blackbox-http' }, 'HTTP 502 from billing health check', 12),
  alert({ alertname: 'ProbeFailed', severity: 'critical', team: 'web', instance: 'https://grafana.internal.acme.io', job: 'blackbox-http' }, 'TLS handshake fails: certificate expired', 2 * 24 * 60),
  alert({ alertname: 'ProbeFailed', severity: 'critical', team: 'db', instance: 'sgp-pg-02:5432', job: 'blackbox-tcp' }, 'TCP 5432 refused', 46, { inhibitedBy: ['fp0001'] }),
  alert({ alertname: 'SslCertificateExpiring', severity: 'critical', team: 'web', instance: 'https://billing.acme.io/health', job: 'blackbox-http' }, 'Certificate expires in 5 days', 3 * 24 * 60),
  alert({ alertname: 'SslCertificateExpiring', severity: 'warning', team: 'web', instance: 'https://api.acme.io/v1/ping', job: 'blackbox-http' }, 'Certificate expires in 12 days', 9 * 24 * 60),
  alert({ alertname: 'DomainExpiring', severity: 'critical', team: 'web', domain: 'acmeconsole.vn', job: 'domain' }, 'acmeconsole.vn registration ends in 6 days', 15 * 24 * 60),
  alert({ alertname: 'WindowsServiceStopped', severity: 'warning', team: 'office', instance: 'hcm-win-02:9182', job: 'windows', name: 'Spooler' }, 'Automatic service Spooler is stopped', 300, { silencedBy: ['a1f3c2d4-ack'] }),
  alert({ alertname: 'HostClockSkew', severity: 'warning', team: 'platform', instance: 'sgp-vm-08:9100', job: 'node' }, 'Clock is 410 ms off', 70, { silencedBy: ['b7e1a9f0-maint'] }),
  // Always firing on purpose: if it stops arriving, the path Prometheus → Alertmanager → receivers is broken.
  alert({ alertname: 'Watchdog', severity: 'none', team: 'platform' }, 'Dead man’s switch: always firing', 30 * 24 * 60),
]

/** Fires per hour over the last 24 h for an alertname (oldest first): what karma shows as the history strip. */
export function hourly(alertname: string): number[] {
  const seed = [...alertname].reduce((a, c) => a + c.charCodeAt(0), 0)
  return Array.from({ length: 24 }, (_, h) => {
    const v = Math.sin(seed + h * 0.9) + Math.sin(seed * 0.3 + h * 0.37)
    const recent = h >= 20 ? 1 : 0
    return Math.max(0, Math.round(v * 1.4 + recent * 2 - 0.4))
  })
}

/** When Alertmanager last received the Watchdog alert, in seconds; a real setup reads it from its own notifications. */
export const WATCHDOG_LAST_SEEN_SEC = 25

// ------------------------------------------------------------------------------------------------------------------
// Alert state history: transitions of Prometheus' ALERTS series (Normal → Pending → Firing → Normal).

export type AlertState = 'normal' | 'pending' | 'firing'

export interface Transition {
  id: string
  at: Date
  alertname: string
  labels: Record<string, string>
  from: AlertState
  to: AlertState
  /** The query value at the transition, formatted. */
  value: string
}

const T: [number, string, Record<string, string>, AlertState, AlertState, string][] = [
  [12, 'ProbeFailed', { instance: 'https://billing.acme.io/health', severity: 'critical' }, 'pending', 'firing', '0'],
  [14, 'ProbeFailed', { instance: 'https://billing.acme.io/health', severity: 'critical' }, 'normal', 'pending', '0'],
  [22, 'PostgresqlTooManyConnections', { instance: 'sgp-pg-01:9187', severity: 'warning' }, 'pending', 'firing', '86%'],
  [27, 'PostgresqlTooManyConnections', { instance: 'sgp-pg-01:9187', severity: 'warning' }, 'normal', 'pending', '81%'],
  [31, 'GraylogJournalFilling', { instance: 'sgp-vm-04:9833', severity: 'warning' }, 'pending', 'firing', '52%'],
  [36, 'GraylogJournalFilling', { instance: 'sgp-vm-04:9833', severity: 'warning' }, 'normal', 'pending', '50%'],
  [41, 'RedisMemoryHigh', { instance: 'fra-redis-01:9121', severity: 'warning' }, 'firing', 'normal', '88%'],
  [46, 'SystemdUnitFailed', { instance: 'sgp-pg-02:9100', severity: 'warning' }, 'pending', 'firing', '1'],
  [47, 'PostgresqlDown', { instance: 'sgp-pg-02:9187', severity: 'critical' }, 'pending', 'firing', '0'],
  [48, 'PostgresqlDown', { instance: 'sgp-pg-02:9187', severity: 'critical' }, 'normal', 'pending', '0'],
  [64, 'RedisMemoryHigh', { instance: 'sgp-pg-03:9121', severity: 'warning' }, 'pending', 'firing', '91%'],
  [69, 'RedisMemoryHigh', { instance: 'sgp-pg-03:9121', severity: 'warning' }, 'normal', 'pending', '90%'],
  [70, 'HostClockSkew', { instance: 'sgp-vm-08:9100', severity: 'warning' }, 'pending', 'firing', '0.41 s'],
  [88, 'KafkaConsumerGroupLag', { consumergroup: 'search-indexer', severity: 'critical' }, 'pending', 'firing', '52K'],
  [93, 'KafkaConsumerGroupLag', { consumergroup: 'search-indexer', severity: 'critical' }, 'normal', 'pending', '41K'],
  [118, 'ProbeFailed', { instance: 'https://status.acme.io', severity: 'critical' }, 'firing', 'normal', '1'],
  [124, 'ProbeFailed', { instance: 'https://status.acme.io', severity: 'critical' }, 'pending', 'firing', '0'],
  [126, 'ProbeFailed', { instance: 'https://status.acme.io', severity: 'critical' }, 'normal', 'pending', '0'],
  [132, 'SystemdUnitFailed', { instance: 'sgp-k8s-07:9100', severity: 'warning' }, 'pending', 'firing', '1'],
  [190, 'PostgresqlTooManyConnections', { instance: 'sgp-pg-01:9187', severity: 'warning' }, 'firing', 'normal', '72%'],
  [240, 'ElasticsearchClusterYellow', { cluster: 'es-logs', severity: 'warning' }, 'pending', 'firing', 'yellow'],
  [300, 'WindowsServiceStopped', { instance: 'hcm-win-02:9182', severity: 'warning' }, 'pending', 'firing', '1'],
  [355, 'PostgresqlTooManyConnections', { instance: 'sgp-pg-01:9187', severity: 'warning' }, 'pending', 'firing', '84%'],
  [410, 'RedisMemoryHigh', { instance: 'fra-redis-01:9121', severity: 'warning' }, 'pending', 'firing', '90%'],
  [520, 'KafkaConsumerGroupLag', { consumergroup: 'billing-events', severity: 'critical' }, 'firing', 'normal', '310'],
  [560, 'KafkaConsumerGroupLag', { consumergroup: 'billing-events', severity: 'critical' }, 'pending', 'firing', '48K'],
  [610, 'SystemdUnitFailed', { instance: 'fra-vm-05:9100', severity: 'warning' }, 'pending', 'firing', '1'],
  [780, 'GraylogJournalFilling', { instance: 'sgp-vm-03:9833', severity: 'warning' }, 'firing', 'normal', '12%'],
  [820, 'GraylogJournalFilling', { instance: 'sgp-vm-03:9833', severity: 'warning' }, 'pending', 'firing', '55%'],
  [1100, 'ProbeFailed', { instance: 'fra-redis-01:6379', severity: 'critical' }, 'firing', 'normal', '1'],
  [1104, 'ProbeFailed', { instance: 'fra-redis-01:6379', severity: 'critical' }, 'pending', 'firing', '0'],
  [1300, 'HostClockSkew', { instance: 'hcm-win-01:9182', severity: 'warning' }, 'firing', 'normal', '0.02 s'],
]

export const TRANSITIONS: Transition[] = T.map(([m, alertname, labels, from, to, value], i) => ({ id: `t${i}`, at: new Date(NOW.getTime() - m * 60_000), alertname, labels, from, to, value }))

/** The PromQL behind the history: Prometheus keeps one ALERTS series per alert and state. */
export const HISTORY_QUERY = 'ALERTS{alertstate=~"pending|firing"}'
