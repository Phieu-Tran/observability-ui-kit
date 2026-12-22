// Who did what (audit events), who signed in (sign-ins) and who was inside (sessions), as one deterministic story:
// a session id on an event or a sign-in always points at a session in SESSIONS, and its time falls inside it.

import { useSyncExternalStore } from 'react'
import type { ReplayEvent } from '../../composites/session-replay/component'
import { users, me, type User } from './people'
import { ago, NOW, pick, rng } from './seed'
import { RANGE_SPEC, type TimeRange } from './telemetry'

// ------------------------------------------------------------------------------------------------------------------
// Shapes

export interface Place {
  city: string
  country: string
  lat: number
  lon: number
}

export type SessionKind = 'web' | 'ssh' | 'kubernetes' | 'database'

export interface AccessSession {
  /** A short reference, never the real session token (OWASP: log a salted hash at most). */
  id: string
  kind: SessionKind
  user: User
  ip: string
  place: Place
  /** Browser and OS, or the client program. */
  device: string
  startedAt: Date
  lastActiveAt: Date
  /** null while the session is open. */
  endedAt: Date | null
  endReason?: 'signed out' | 'idle timeout' | 'maximum length' | 'ended by an admin' | 'closed'
  /** Web only: when it ends without activity, and at the latest. */
  idleExpiresAt?: Date
  expiresAt?: Date
  /** Infrastructure only. */
  target?: { name: string; hostId?: string; account: string }
  /** "Recorded" by an access proxy (can be replayed) or put together from SSH / PAM / database logs (cannot). */
  source?: 'recorded' | 'logs'
  reason?: string
  approvedBy?: string
  recording?: ReplayEvent[]
}

export type AuditResult = 'success' | 'denied' | 'failed'

export interface AuditEvent {
  id: string
  at: Date
  actor: { type: 'user' | 'api-key' | 'system'; name: string; detail: string; initials: string; userId?: string }
  /** namespace.verb */
  action: string
  summary: string
  object: string
  result: AuditResult
  /** Changes people should look at: permissions, keys, security settings. */
  sensitive?: boolean
  ip?: string
  place?: Place
  device?: string
  sessionId?: string
  changes?: { field: string; from?: string; to?: string }[]
  /** Fields only this kind of event has. */
  fields?: Record<string, string>
}

/** Kinds of action people pick from, by the namespace of `action`. A namespace that is not here falls under "Other". */
export const AUDIT_GROUPS: { id: string; label: string; namespaces: string[] }[] = [
  { id: 'people', label: 'People', namespaces: ['member'] },
  { id: 'security', label: 'Security', namespaces: ['security', 'api_key'] },
  { id: 'sessions', label: 'Sessions', namespaces: ['session'] },
  { id: 'alerts', label: 'Alerts', namespaces: ['alert_rule', 'silence'] },
  { id: 'dashboards', label: 'Dashboards', namespaces: ['dashboard'] },
  { id: 'delivery', label: 'Deploys and webhooks', namespaces: ['deploy', 'webhook'] },
  { id: 'data', label: 'Billing and exports', namespaces: ['billing', 'logs'] },
]

export const auditGroupOf = (action: string) => AUDIT_GROUPS.find((g) => g.namespaces.includes(action.split('.')[0]))?.id ?? 'other'

export type SignInResult = 'success' | 'failed' | 'blocked'

export interface SignIn {
  id: string
  at: Date
  user: User
  result: SignInResult
  /** Why it failed or was blocked, in words. */
  reason?: string
  method: 'Password' | 'SSO' | 'Passkey'
  /** The second step; undefined when it was never reached. */
  secondStep?: 'Authenticator app' | 'Security key' | 'Not required'
  ip: string
  place: Place
  device: string
  /** Why this sign-in deserves a look, in words. */
  risks: string[]
  sessionId?: string
}

// ------------------------------------------------------------------------------------------------------------------
// People, places, devices

const PLACES: Record<string, Place> = {
  'Ho Chi Minh City': { city: 'Ho Chi Minh City', country: 'Vietnam', lat: 10.82, lon: 106.63 },
  Hanoi: { city: 'Hanoi', country: 'Vietnam', lat: 21.03, lon: 105.85 },
  'Da Nang': { city: 'Da Nang', country: 'Vietnam', lat: 16.05, lon: 108.2 },
  Singapore: { city: 'Singapore', country: 'Singapore', lat: 1.35, lon: 103.82 },
  Berlin: { city: 'Berlin', country: 'Germany', lat: 52.52, lon: 13.4 },
  Tokyo: { city: 'Tokyo', country: 'Japan', lat: 35.68, lon: 139.69 },
  Austin: { city: 'Austin', country: 'United States', lat: 30.27, lon: -97.74 },
  London: { city: 'London', country: 'United Kingdom', lat: 51.51, lon: -0.13 },
}
const BUCHAREST: Place = { city: 'Bucharest', country: 'Romania', lat: 44.43, lon: 26.1 }
const SAO_PAULO: Place = { city: 'São Paulo', country: 'Brazil', lat: -23.55, lon: -46.63 }

const DEVICES = ['Chrome 143 on Windows', 'Chrome 143 on macOS', 'Safari 26 on iPhone', 'Firefox 145 on Linux', 'Edge 143 on Windows', 'Safari 26 on macOS']
const active = users.filter((u) => u.status === 'active')
// Documentation addresses (RFC 5737), so no real network is named. One home address per person.
const homeIp = (u: User) => `203.0.113.${10 + Number(u.id.slice(1))}`
const homeDevice = (u: User) => DEVICES[Number(u.id.slice(1)) % DEVICES.length]
const placeOf = (u: User) => PLACES[u.location]
const minutes = (d: Date, m: number) => new Date(d.getTime() + m * 60_000)
const ref = (prefix: string, r: () => number) => `${prefix}_${Math.floor(r() * 0xffffff).toString(16).padStart(6, '0')}`

export const SESSION_KIND: Record<SessionKind, { label: string; article: string }> = {
  web: { label: 'Web', article: 'a web' },
  ssh: { label: 'SSH', article: 'an SSH' },
  kubernetes: { label: 'Kubernetes', article: 'a Kubernetes' },
  database: { label: 'Database', article: 'a database' },
}

const IDLE_MIN = 30
const MAX_MIN = 12 * 60
export const SESSION_POLICY = { idle: '30 minutes', maximum: '12 hours' }

// ------------------------------------------------------------------------------------------------------------------
// Sessions

const webSessions: AccessSession[] = (() => {
  const r = rng(7001)
  const out: AccessSession[] = []
  // Now: the person using the app, then a dozen others.
  const open = [me, ...active.filter((u) => u.id !== me.id).slice(0, 13)]
  open.forEach((user, i) => {
    const started = i === 0 ? 64 : 12 + Math.floor(r() * 420)
    const idle = i === 0 ? 0 : Math.floor(r() * 26)
    const lastActiveAt = ago(Math.min(idle, started))
    const startedAt = ago(started)
    out.push({ id: ref('ws', r), kind: 'web', user, ip: homeIp(user), place: placeOf(user), device: homeDevice(user), startedAt, lastActiveAt, endedAt: null, idleExpiresAt: minutes(lastActiveAt, IDLE_MIN), expiresAt: minutes(startedAt, MAX_MIN) })
  })
  // Before: about eight a day over two weeks.
  for (let i = 0; i < 112; i++) {
    const user = pick(r, active)
    const startedAt = ago(500 + i * 172 + Math.floor(r() * 150))
    const length = 8 + Math.floor(r() * 380)
    const roll = r()
    // A session that hit the maximum length must have started long enough ago to be over by now.
    const endReason = roll < 0.5 ? 'signed out' : roll < 0.95 || i < 3 ? 'idle timeout' : 'maximum length'
    const endedAt = minutes(startedAt, endReason === 'maximum length' ? MAX_MIN : length)
    out.push({ id: ref('ws', r), kind: 'web', user, ip: homeIp(user), place: placeOf(user), device: homeDevice(user), startedAt, lastActiveAt: endReason === 'idle timeout' ? minutes(endedAt, -IDLE_MIN) : endedAt, endedAt, endReason })
  }
  return out
})()

const sshFix: ReplayEvent[] = [
  { at: 0, type: 'note', text: 'Session recorded by the access proxy. Passwords and tokens are masked.' },
  { at: 1.2, type: 'input', prompt: 'deploy@sgp-pg-02:~$', text: 'systemctl status postgresql@16-main' },
  { at: 1.9, type: 'output', text: '× postgresql@16-main.service - PostgreSQL Cluster 16-main\n     Loaded: loaded (/lib/systemd/system/postgresql@.service; enabled)\n     Active: failed (Result: exit-code) since Wed 2026-12-09 14:05:41 +07' },
  { at: 19, type: 'input', prompt: 'deploy@sgp-pg-02:~$', text: 'df -h /var/lib/postgresql' },
  { at: 19.6, type: 'output', text: 'Filesystem      Size  Used Avail Use% Mounted on\n/dev/sdb1       1.8T  1.8T     0 100% /var/lib/postgresql' },
  { at: 47, type: 'input', prompt: 'deploy@sgp-pg-02:~$', text: 'sudo du -sh /var/lib/postgresql/16/main/pg_wal', tone: 'warning', reason: 'Ran as root' },
  { at: 49.2, type: 'output', text: '1.1T    /var/lib/postgresql/16/main/pg_wal' },
  { at: 88, type: 'input', prompt: 'deploy@sgp-pg-02:~$', text: 'sudo -u postgres psql -h sgp-pg-01 -c "SELECT slot_name, active, pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) AS behind FROM pg_replication_slots;"', tone: 'warning', reason: 'Ran as postgres' },
  { at: 89.4, type: 'output', text: '    slot_name     | active | behind\n------------------+--------+---------\n standby_sgp_pg02 | f      | 1094 GB\n(1 row)' },
  { at: 141, type: 'input', prompt: 'deploy@sgp-pg-02:~$', text: 'sudo lvextend -L +500G /dev/vg_pg/data', tone: 'danger', reason: 'Changed storage on a production host' },
  { at: 142.8, type: 'output', text: '  Size of logical volume vg_pg/data changed from <1.82 TiB to <2.31 TiB.\n  Logical volume vg_pg/data successfully resized.' },
  { at: 156, type: 'input', prompt: 'deploy@sgp-pg-02:~$', text: 'sudo resize2fs /dev/vg_pg/data', tone: 'warning', reason: 'Ran as root' },
  { at: 163, type: 'output', text: 'The filesystem on /dev/vg_pg/data is now 619315200 (4k) blocks long.' },
  { at: 171, type: 'input', prompt: 'deploy@sgp-pg-02:~$', text: 'sudo systemctl start postgresql@16-main', tone: 'danger', reason: 'Started a production database' },
  { at: 182, type: 'input', prompt: 'deploy@sgp-pg-02:~$', text: 'tail -n 3 /var/log/postgresql/postgresql-16-main.log' },
  { at: 182.5, type: 'output', text: 'LOG:  entering standby mode\nLOG:  redo starts at 7A/91000028\nFATAL:  could not receive data from WAL stream: ERROR:  requested WAL segment has already been removed' },
]

const sqlFix: ReplayEvent[] = [
  { at: 0, type: 'note', text: 'Connected to billing on sgp-pg-01 as support_ro through the access proxy.' },
  { at: 2, type: 'input', prompt: 'billing=>', text: "SELECT id, status, amount_cents FROM invoices WHERE customer_id = 'cus_globex' ORDER BY created_at DESC LIMIT 3;" },
  { at: 2.3, type: 'output', text: '      id      | status | amount_cents\n--------------+--------+--------------\n INV-2026-012 | paid   |       482000\n INV-2026-011 | open   |       482000\n INV-2026-010 | paid   |       451000\n(3 rows)' },
  { at: 34, type: 'input', prompt: 'billing=>', text: "UPDATE invoices SET status = 'void' WHERE id = 'INV-2026-011';", tone: 'danger', reason: 'Tried to change data with a read-only account' },
  { at: 34.2, type: 'output', text: 'ERROR:  permission denied for table invoices' },
  { at: 71, type: 'input', prompt: 'billing=>', text: 'SELECT email, card_last4 FROM customers;', tone: 'warning', reason: 'Read personal data without a WHERE clause' },
  { at: 71.9, type: 'output', text: '        email         | card_last4\n----------------------+------------\n ap@globex.example    | ••••\n billing@initech.test | ••••\n(2 of 18,240 rows shown, card_last4 masked)' },
  { at: 80, type: 'input', prompt: 'billing=>', text: '\\q' },
  { at: 80.2, type: 'note', text: 'Session closed' },
]

const kubeFix: ReplayEvent[] = [
  { at: 0, type: 'note', text: 'kubectl exec into checkout/checkout-api-7 (container api)' },
  { at: 1, type: 'input', prompt: '/app #', text: 'env | grep -i pool' },
  { at: 1.3, type: 'output', text: 'DB_POOL_SIZE=8\nDB_POOL_TIMEOUT_MS=30000\nDB_PASSWORD=••••••••' },
  { at: 22, type: 'input', prompt: '/app #', text: 'wget -qO- localhost:8080/debug/pool' },
  { at: 22.6, type: 'output', text: '{"size":8,"in_use":8,"waiting":41}' },
  { at: 58, type: 'input', prompt: '/app #', text: 'kill -HUP 1', tone: 'danger', reason: 'Reloaded a running production process' },
  { at: 58.4, type: 'output', text: 'config reloaded' },
  { at: 66, type: 'input', prompt: '/app #', text: 'exit' },
  { at: 66.3, type: 'note', text: 'Session closed' },
]

const routine = (account: string, host: string, seed: number): ReplayEvent[] => {
  const r = rng(seed)
  const CMDS: [string, string, ReplayEvent['tone']?, string?][] = [
    ['uptime', ' 09:12:44 up 41 days,  2:03,  1 user,  load average: 0.42, 0.38, 0.35'],
    ['df -h /', 'Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        97G   41G   52G  45% /'],
    ['free -h', '               total        used        free\nMem:            31Gi        17Gi       4.2Gi'],
    ['journalctl -p err -n 3 --no-pager', 'kernel: nf_conntrack: table full, dropping packet\nsshd[4412]: error: maximum authentication attempts exceeded'],
    ['sudo apt-get update', 'Reading package lists... Done', 'warning', 'Ran as root'],
    ['ss -ltnp | head -4', 'State   Recv-Q  Send-Q  Local Address:Port\nLISTEN  0       511           0.0.0.0:80\nLISTEN  0       128           0.0.0.0:22'],
  ]
  let at = 1
  return CMDS.filter(() => r() < 0.75).flatMap(([text, output, tone, reason]) => {
    const e: ReplayEvent[] = [{ at, type: 'input', prompt: `${account}@${host}:~$`, text, tone, reason }, { at: at + 0.5, type: 'output', text: output }]
    at += 4 + Math.round(r() * 30)
    return e
  })
}

const sre = active.filter((u) => u.role !== 'Viewer')
type Plan = { kind: SessionKind; user: number; start: number; length: number | null; target: AccessSession['target']; source: 'recorded' | 'logs'; reason?: string; approver?: number; rec?: ReplayEvent[] }
const PLANS: Plan[] = [
  { kind: 'ssh', user: 1, start: 21, length: null, target: { name: 'sgp-pg-02', hostId: 'sgp-pg-02', account: 'deploy' }, source: 'recorded', reason: 'INC-213 billing database down', approver: 3, rec: sshFix },
  { kind: 'kubernetes', user: 4, start: 9, length: null, target: { name: 'checkout/checkout-api-8', account: 'developer' }, source: 'recorded', reason: 'INC-212 checkout latency', approver: 1 },
  { kind: 'ssh', user: 6, start: 48, length: null, target: { name: 'fra-vm-05', hostId: 'fra-vm-05', account: 'ops' }, source: 'logs' },
  { kind: 'database', user: 2, start: 95, length: 1.4, target: { name: 'billing on sgp-pg-01', hostId: 'sgp-pg-01', account: 'support_ro' }, source: 'recorded', reason: 'Ticket 4821: Globex invoice', approver: 0, rec: sqlFix },
  { kind: 'kubernetes', user: 4, start: 130, length: 1.2, target: { name: 'checkout/checkout-api-7', account: 'developer' }, source: 'recorded', reason: 'INC-212 checkout latency', approver: 1, rec: kubeFix },
]

const infraSessions: AccessSession[] = (() => {
  const r = rng(8101)
  const HOSTS = ['sgp-pg-02', 'sgp-pg-03', 'sgp-vm-03', 'sgp-vm-04', 'fra-vm-05', 'fra-redis-01', 'sgp-k8s-07', 'hcm-win-01', 'sgp-pg-01']
  const make = (p: Plan): AccessSession => {
    const user = sre[p.user % sre.length]
    const startedAt = ago(p.start)
    const endedAt = p.length === null ? null : minutes(startedAt, p.length)
    return {
      id: ref('as', r),
      kind: p.kind,
      user,
      ip: homeIp(user),
      place: placeOf(user),
      device: p.kind === 'ssh' ? 'OpenSSH 9.9' : p.kind === 'database' ? 'psql 17' : 'kubectl 1.34',
      startedAt,
      lastActiveAt: endedAt ?? ago(Math.min(2, p.start)),
      endedAt,
      endReason: endedAt ? 'closed' : undefined,
      target: p.target,
      source: p.source,
      reason: p.reason,
      approvedBy: p.approver === undefined ? undefined : sre[p.approver % sre.length].name,
      recording: p.rec,
    }
  }
  const history = Array.from({ length: 34 }, (_, i): Plan => {
    const host = HOSTS[i % HOSTS.length]
    const database = i % 5 === 4
    const recorded = r() < 0.55
    const account = database ? 'readonly' : r() < 0.2 ? 'root' : 'ops'
    const rec = recorded ? (database ? sqlFix : routine(account, host, 9000 + i)) : undefined
    return {
      kind: database ? 'database' : 'ssh',
      user: Math.floor(r() * 9),
      start: 260 + i * 560 + Math.floor(r() * 300),
      // A recorded session is as long as its recording.
      length: rec ? Math.max(1, (rec.at(-1)?.at ?? 60) / 60) : 3 + Math.floor(r() * 50),
      target: database ? { name: 'billing on sgp-pg-01', hostId: 'sgp-pg-01', account } : { name: host, hostId: host, account },
      source: recorded ? 'recorded' : 'logs',
      reason: recorded ? pick(r, ['Weekly patching', 'Disk clean-up', 'Backup check', 'Ticket 4790']) : undefined,
      approver: recorded ? 0 : undefined,
      rec,
    }
  })
  return [...PLANS, ...history].map(make)
})()

const SESSIONS: AccessSession[] = [...webSessions, ...infraSessions].sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime())

/** Idle or closed sessions keep their id, so links from old events still open them. */
export const isInfra = (s: AccessSession) => s.kind !== 'web'
/** Commands run in a session, from the recording. */
export const commandsIn = (s: AccessSession) => s.recording?.filter((e) => e.type === 'input') ?? []

// ------------------------------------------------------------------------------------------------------------------
// Sign-ins: one success per web session, plus the attempts that did not get in.

export const signIns: SignIn[] = (() => {
  const r = rng(6107)
  const out: SignIn[] = webSessions.map((s, i) => {
    const method = pick(r, ['SSO', 'SSO', 'Password', 'Passkey'] as const)
    const fresh = i > 0 && r() < 0.05
    return {
      id: `si${i}`,
      at: s.startedAt,
      user: s.user,
      result: 'success',
      method,
      secondStep: method === 'Passkey' ? 'Not required' : pick(r, ['Authenticator app', 'Authenticator app', 'Security key'] as const),
      ip: s.ip,
      place: s.place,
      device: s.device,
      risks: fresh ? ['First sign-in from this device'] : [],
      sessionId: s.id,
    }
  })
  const REASONS = ['Wrong password', 'Wrong password', 'Wrong verification code', 'SSO assertion expired']
  for (let i = 0; i < 30; i++) {
    const user = pick(r, active)
    const reason = pick(r, REASONS)
    out.push({ id: `sf${i}`, at: ago(35 + i * 640 + Math.floor(r() * 500)), user, result: 'failed', reason, method: reason.startsWith('SSO') ? 'SSO' : 'Password', secondStep: reason.includes('code') ? 'Authenticator app' : undefined, ip: homeIp(user), place: placeOf(user), device: homeDevice(user), risks: [] })
  }
  // The story: someone guesses one person's password, then the lockout stops them.
  const victim = active[5]
  for (let i = 0; i < 9; i++) {
    const blocked = i >= 6
    out.push({
      id: `sb${i}`,
      at: ago(176 - i * 0.6),
      user: victim,
      result: blocked ? 'blocked' : 'failed',
      reason: blocked ? 'Locked for 15 minutes' : 'Wrong password',
      method: 'Password',
      ip: '198.51.100.23',
      place: BUCHAREST,
      device: 'python-requests 2.32',
      risks: ['Many failed attempts in a few minutes', 'Never signed in from Romania before'],
    })
  }
  const traveller = active[8]
  out.push({ id: 'st0', at: ago(402), user: traveller, result: 'blocked', reason: 'Blocked by the location policy', method: 'Password', secondStep: undefined, ip: '192.0.2.77', place: SAO_PAULO, device: 'Chrome 143 on Windows', risks: [`Too far from ${traveller.location} for the time between sign-ins`] })
  return out.sort((a, b) => b.at.getTime() - a.at.getTime())
})()

// ------------------------------------------------------------------------------------------------------------------
// Audit events: what people did inside their web sessions, plus API keys, the system and the sessions themselves.

const actorOf = (u: User): AuditEvent['actor'] => ({ type: 'user', name: u.name, detail: u.email, initials: u.initials, userId: u.id })
const SYSTEM: AuditEvent['actor'] = { type: 'system', name: 'Acme Console', detail: 'System', initials: 'AC' }
const CI: AuditEvent['actor'] = { type: 'api-key', name: 'ci-pipeline', detail: 'API key acme_live_••••b71c', initials: 'CI' }

type Template = Pick<AuditEvent, 'action' | 'summary' | 'object'> & Partial<Pick<AuditEvent, 'result' | 'sensitive' | 'changes' | 'fields'>>
const TEMPLATES: Template[] = [
  { action: 'dashboard.updated', summary: 'updated the dashboard', object: 'Production', changes: [{ field: 'panels', from: '11', to: '12' }] },
  { action: 'alert_rule.updated', summary: 'changed the alert rule', object: 'High error rate', changes: [{ field: 'threshold', from: '2%', to: '1.5%' }, { field: 'for', from: '10m', to: '5m' }] },
  { action: 'silence.created', summary: 'silenced', object: 'sgp-vm-08 maintenance', fields: { duration: '2 h', matchers: 'instance="sgp-vm-08"' } },
  { action: 'dashboard.created', summary: 'created the dashboard', object: 'Checkout funnel' },
  { action: 'member.invited', summary: 'invited', object: 'emma.garcia@acme.io', fields: { role: 'Viewer', team: 'Growth' } },
  { action: 'logs.exported', summary: 'exported logs from', object: 'Production · errors', fields: { rows: '12,480', format: 'CSV' } },
  { action: 'member.role_changed', summary: 'changed the role of', object: 'Duc Nguyen', sensitive: true, changes: [{ field: 'role', from: 'Viewer', to: 'Admin' }] },
  { action: 'api_key.created', summary: 'created the API key', object: 'Grafana bridge', sensitive: true, changes: [{ field: 'scopes', to: 'read' }, { field: 'expires', to: '90 days' }] },
  { action: 'billing.viewed', summary: 'tried to open', object: 'Billing', result: 'denied', fields: { required_permission: 'billing.manage' } },
  { action: 'webhook.updated', summary: 'changed the webhook', object: 'Slack #incidents', changes: [{ field: 'events', from: 'alert.fired', to: 'alert.fired, alert.resolved' }] },
  { action: 'dashboard.deleted', summary: 'deleted the dashboard', object: 'Old checkout funnel' },
  { action: 'security.mfa_disabled', summary: 'turned off two-step verification for', object: 'their own account', sensitive: true, changes: [{ field: 'two_step', from: 'on', to: 'off' }] },
]

const seedAudit: AuditEvent[] = (() => {
  const r = rng(5209)
  const out: AuditEvent[] = []
  let n = 0
  const add = (e: Omit<AuditEvent, 'id'>) => out.push({ ...e, id: `ev${n++}` })
  for (const s of webSessions) {
    const span = (s.lastActiveAt.getTime() - s.startedAt.getTime()) / 60_000
    const count = 1 + Math.floor(r() * 4)
    for (let i = 0; i < count; i++) {
      // Everyday changes are common; the sensitive ones at the end of the list are rare.
      const t = TEMPLATES[Math.floor(r() ** 1.6 * TEMPLATES.length)]
      add({ ...t, result: t.result ?? 'success', at: minutes(s.startedAt, span * r()), actor: actorOf(s.user), ip: s.ip, place: s.place, device: s.device, sessionId: s.id })
    }
  }
  for (const s of infraSessions) {
    const base = { actor: actorOf(s.user), ip: s.ip, place: s.place, device: s.device, sessionId: s.id, result: 'success' as const, object: s.target!.name }
    add({ ...base, at: s.startedAt, action: 'session.started', summary: `opened ${SESSION_KIND[s.kind].article} session on`, sensitive: s.target!.account === 'root', fields: { account: s.target!.account, ...(s.reason ? { reason: s.reason } : {}), ...(s.approvedBy ? { approved_by: s.approvedBy } : {}) } })
    if (s.endedAt) add({ ...base, at: s.endedAt, action: 'session.ended', summary: `closed ${SESSION_KIND[s.kind].article} session on`, fields: { account: s.target!.account } })
  }
  for (let i = 0; i < 26; i++) {
    const failed = i % 9 === 1
    add({ at: ago(92 + i * 760), actor: CI, action: 'deploy.created', summary: failed ? 'failed to deploy' : 'deployed', object: `checkout v2.14.${26 - i}`, result: failed ? 'failed' : 'success', ip: '192.0.2.10', device: 'GitHub Actions', fields: { commit: Math.floor(r() * 0xfffffff).toString(16), ...(failed ? { error: 'health check timed out' } : {}) } })
  }
  const locked = signIns.find((x) => x.result === 'blocked' && x.place === BUCHAREST)!
  add({ at: ago(172.3), actor: SYSTEM, action: 'security.account_locked', summary: 'locked the account of', object: locked.user.name, result: 'success', sensitive: true, ip: locked.ip, place: locked.place, fields: { failed_attempts: '6', locked_for: '15 minutes' } })
  return out.sort((a, b) => b.at.getTime() - a.at.getTime())
})()

// ------------------------------------------------------------------------------------------------------------------
// The store: ending a session or watching a recording is itself an audit event, on every page at once.
// Replace these functions with calls to your API; the server writes the event, never the browser.

let state = { sessions: SESSIONS, audit: seedAudit }
const listeners = new Set<() => void>()
const commit = (next: typeof state) => {
  state = next
  listeners.forEach((f) => f())
}
const subscribe = (f: () => void) => {
  listeners.add(f)
  return () => void listeners.delete(f)
}
export const useAccess = () => useSyncExternalStore(subscribe, () => state)

const mine = () => state.sessions.find((s) => s.user.id === me.id && s.kind === 'web' && !s.endedAt)
/** The session this browser is using: it cannot end itself from the admin list. */
export const currentSessionId = webSessions[0].id
let written = 0
const byMe = (e: Pick<AuditEvent, 'action' | 'summary' | 'object' | 'fields' | 'sensitive'>): AuditEvent => {
  const s = mine() ?? webSessions[0]
  return { ...e, id: `me${written++}`, at: NOW, actor: actorOf(me), result: 'success', ip: s.ip, place: s.place, device: s.device, sessionId: s.id }
}

export function endSessions(ids: string[]) {
  const hit = state.sessions.filter((s) => ids.includes(s.id) && !s.endedAt && s.id !== currentSessionId)
  if (!hit.length) return 0
  const gone = new Set(hit.map((s) => s.id))
  commit({
    sessions: state.sessions.map((s) => (gone.has(s.id) ? { ...s, endedAt: NOW, endReason: 'ended by an admin' as const } : s)),
    audit: [...hit.map((s) => byMe({ action: 'session.terminated', summary: `ended the ${SESSION_KIND[s.kind].label} session of`, object: s.user.name, sensitive: true, fields: { session: s.id, ...(s.target ? { target: s.target.name } : {}) } })), ...state.audit],
  })
  return hit.length
}

export function recordingViewed(s: AccessSession) {
  commit({ ...state, audit: [byMe({ action: 'session.recording_viewed', summary: 'watched the recording of', object: `${s.user.name} on ${s.target?.name ?? 'the console'}`, fields: { session: s.id } }), ...state.audit] })
}

// ------------------------------------------------------------------------------------------------------------------
// Time ranges

export const rangeMinutes = (range: TimeRange) => RANGE_SPEC[range].points * RANGE_SPEC[range].stepMin

/** Up to 28 equal buckets that end now: their labels and which bucket a time falls in (-1: outside the range). */
export function bucketsOf(range: TimeRange) {
  const total = rangeMinutes(range)
  const n = { '15m': 15, '30m': 15, '1h': 20, '6h': 24, '24h': 24, '7d': 28, '14d': 28 }[range]
  const step = total / n
  const labels = Array.from({ length: n }, (_, i) => {
    const d = ago(total - i * step)
    const clock = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    return range === '7d' || range === '14d' ? `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} ${clock}` : clock
  })
  const indexOf = (d: Date) => {
    const back = (NOW.getTime() - d.getTime()) / 60_000
    return back < 0 || back > total ? -1 : Math.min(n - 1, Math.floor((total - back) / step))
  }
  return { labels, indexOf }
}
