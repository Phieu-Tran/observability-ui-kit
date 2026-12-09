import { ago, pick, rng, walk } from './seed'

export const TIME_RANGES = ['15m', '30m', '1h', '6h', '24h', '7d', '14d'] as const
export type TimeRange = (typeof TIME_RANGES)[number]

/** Points and label format per range, so charts get a sensible resolution. */
export const RANGE_SPEC: Record<TimeRange, { points: number; stepMin: number; label: (d: Date) => string; title: string }> = {
  '15m': { points: 15, stepMin: 1, label: (d) => hm(d), title: 'Last 15 minutes' },
  '30m': { points: 30, stepMin: 1, label: (d) => hm(d), title: 'Last 30 minutes' },
  '1h': { points: 30, stepMin: 2, label: (d) => hm(d), title: 'Last hour' },
  '6h': { points: 36, stepMin: 10, label: (d) => hm(d), title: 'Last 6 hours' },
  '24h': { points: 24, stepMin: 60, label: (d) => hm(d), title: 'Last 24 hours' },
  '7d': { points: 28, stepMin: 360, label: (d) => d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }), title: 'Last 7 days' },
  '14d': { points: 28, stepMin: 720, label: (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), title: 'Last 14 days' },
}

function hm(d: Date) {
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

export function axis(range: TimeRange) {
  const s = RANGE_SPEC[range]
  return Array.from({ length: s.points }, (_, i) => s.label(ago((s.points - 1 - i) * s.stepMin)))
}

const rangeSeed = (range: TimeRange) => TIME_RANGES.indexOf(range) * 97

export type MetricKey = 'rps' | 'errors' | 'p50' | 'p95' | 'p99' | 'cpu' | 'mem'

const BASE: Record<MetricKey, number> = { rps: 820, errors: 0.6, p50: 92, p95: 228, p99: 410, cpu: 58, mem: 71 }
const SPREAD: Record<MetricKey, number> = { rps: 120, errors: 0.35, p50: 12, p95: 34, p99: 70, cpu: 10, mem: 4 }
const CEIL: Partial<Record<MetricKey, number>> = { cpu: 100, mem: 100 }

export function metric(name: MetricKey, range: TimeRange) {
  const n = RANGE_SPEC[range].points
  return walk(name.length * 31 + rangeSeed(range) + 7, n, BASE[name], SPREAD[name], 0, CEIL[name])
}

/** Per-service series: each service has its own level, percentages stay within 0–100. */
const SERVICE_SCALE: Record<string, Partial<Record<MetricKey, number>>> = {
  'api-gateway': { rps: 1.9, errors: 0.2, cpu: 0.55, mem: 0.62 },
  checkout: { rps: 0.5, errors: 3.6, cpu: 0.9, mem: 0.88 },
  auth: { rps: 1.1, errors: 0.15, cpu: 0.4, mem: 0.5 },
  search: { rps: 0.7, errors: 0.4, cpu: 0.75, mem: 0.8 },
  billing: { rps: 0.05, errors: 5, cpu: 0.2, mem: 0.45 },
  notifications: { rps: 0.35, errors: 0.25, cpu: 0.3, mem: 0.4 },
  recommendations: { rps: 0.3, errors: 0.5, cpu: 1.2, mem: 1.15 },
}

export function serviceMetric(service: string, name: MetricKey, range: TimeRange) {
  const k = SERVICE_SCALE[service]?.[name] ?? 1
  const n = RANGE_SPEC[range].points
  const seed = service.length * 53 + name.length * 31 + rangeSeed(range)
  return walk(seed, n, BASE[name] * k, SPREAD[name] * Math.sqrt(k), 0, CEIL[name])
}

export const LATENCY_BUCKETS = ['<25 ms', '25–50', '50–100', '100–200', '200–400', '400–800', '0.8–1.6 s', '>1.6 s']

/** Requests per latency bucket per interval for the range; the slow tail grows over the last third. */
export function latencyHeatmap(range: TimeRange): number[][] {
  const n = RANGE_SPEC[range].points
  const r = rng(4242 + n)
  return Array.from({ length: n }, (_, c) => {
    const tail = c >= (n * 2) / 3 ? 1.7 : 1
    const base = 800 + Math.sin(c / 4) * 160
    return LATENCY_BUCKETS.map((_, b) => {
      const centre = 2.2 + (tail - 1) * 1.8
      const w = Math.exp(-((b - centre) ** 2) / (2 * (1.05 * tail) ** 2))
      return Math.round(base * w * (0.85 + r() * 0.3))
    })
  })
}

export type ServiceStatus = 'operational' | 'degraded' | 'outage'

export interface Service {
  id: string
  name: string
  owner: string
  status: ServiceStatus
  uptime: number
  p95: number
  errorRate: number
  rps: number
  version: string
  /** 90 days of daily availability, 1 = full. */
  history: number[]
}

export const services: Service[] = [
  ['api-gateway', 'Platform', 'operational', 99.99, 84, 0.08, 1840, 'v4.12.1'],
  ['checkout', 'Payments', 'degraded', 99.71, 612, 2.4, 420, 'v2.14.0'],
  ['auth', 'Platform', 'operational', 99.97, 63, 0.05, 960, 'v3.2.0'],
  ['search', 'Growth', 'operational', 99.93, 142, 0.21, 610, 'v1.30.2'],
  ['billing', 'Payments', 'outage', 98.42, 0, 100, 0, 'v5.0.3'],
  ['notifications', 'Platform', 'operational', 99.95, 51, 0.11, 330, 'v2.7.9'],
  ['recommendations', 'Data', 'operational', 99.9, 188, 0.3, 280, 'v0.19.4'],
].map(([name, owner, status, uptime, p95, errorRate, rps, version], i) => {
  const r = rng(300 + i)
  return {
    id: name as string,
    name: name as string,
    owner: owner as string,
    status: status as ServiceStatus,
    uptime: uptime as number,
    p95: p95 as number,
    errorRate: errorRate as number,
    rps: rps as number,
    version: version as string,
    history: Array.from({ length: 90 }, (_, d) => (d === 89 && status === 'outage' ? 0.62 : r() < 0.04 ? 0.97 + r() * 0.02 : 1)),
  }
})

export type Level = 'ERROR' | 'WARN' | 'INFO' | 'DEBUG'

export interface LogLine {
  id: string
  time: Date
  level: Level
  service: string
  message: string
  traceId: string
  attributes: Record<string, string | number>
}

const MESSAGES: Record<Level, string[]> = {
  ERROR: ['Upstream timeout after 30000ms', 'Connection refused: postgres-primary:5432', 'Unhandled exception in payment handler', 'Card processor returned 502'],
  WARN: ['Retrying request (attempt 2/3)', 'Slow query detected (1.8s)', 'Cache miss ratio above 40%', 'Rate limit at 85% for tenant acme'],
  INFO: ['Request completed 200 OK', 'User session created', 'Job batch #4821 processed', 'Deployment v2.14.0 healthy'],
  DEBUG: ['Resolved config from env', 'Span exported to collector', 'Pool size adjusted to 32', 'Feature flag new-pricing evaluated'],
}

export const logs: LogLine[] = (() => {
  const r = rng(42)
  const levels: Level[] = ['INFO', 'INFO', 'INFO', 'INFO', 'DEBUG', 'DEBUG', 'WARN', 'ERROR']
  return Array.from({ length: 240 }, (_, i) => {
    const level = pick(r, levels)
    const service = pick(r, services).name
    return {
      id: `l${i}`,
      time: ago(i * 0.35 + r() * 0.2),
      level,
      service,
      message: pick(r, MESSAGES[level]),
      traceId: Math.floor(r() * 0xffffffff).toString(16).padStart(8, '0'),
      attributes: { 'http.method': pick(r, ['GET', 'POST', 'PUT']), 'http.status_code': level === 'ERROR' ? 502 : 200, 'k8s.pod': `${service}-${Math.floor(r() * 9000 + 1000)}`, region: pick(r, ['eu-west-1', 'ap-southeast-1', 'us-east-1']) },
    }
  })
})()

export interface Span {
  id: string
  parent?: string
  service: string
  name: string
  start: number
  duration: number
  error?: boolean
}

export interface Trace {
  id: string
  root: string
  service: string
  duration: number
  spans: Span[]
  status: 'ok' | 'error'
  time: Date
}

function buildSpans(seed: number, error: boolean): Span[] {
  const r = rng(seed)
  const spans: Span[] = [{ id: 's1', service: 'api-gateway', name: 'POST /api/checkout', start: 0, duration: 0 }]
  const add = (parent: string, service: string, name: string, start: number, duration: number, err?: boolean) => spans.push({ id: `s${spans.length + 1}`, parent, service, name, start, duration, error: err })
  const a = 4 + r() * 6
  add('s1', 'auth', 'VerifyToken', 2, a)
  add('s1', 'checkout', 'CreateOrder', a + 4, 0)
  const c = spans[spans.length - 1]
  const q = 20 + r() * 40
  add(c.id, 'checkout', 'SELECT carts', c.start + 2, q)
  const pay = 80 + r() * 220
  add(c.id, 'billing', 'ChargeCard', c.start + q + 6, pay, error)
  add(c.id, 'notifications', 'SendReceipt', c.start + q + pay + 10, 12 + r() * 10)
  c.duration = q + pay + 30
  spans[0].duration = c.start + c.duration + 6
  return spans
}

export const traces: Trace[] = Array.from({ length: 24 }, (_, i) => {
  const error = i % 5 === 1
  const spans = buildSpans(700 + i, error)
  return { id: (0x9f3a12c0 + i * 7919).toString(16), root: spans[0].name, service: 'api-gateway', duration: Math.round(spans[0].duration), spans, status: error ? 'error' : 'ok', time: ago(i * 3 + 1) }
})

export type Severity = 'critical' | 'warning' | 'info'

export interface AlertEvent {
  id: string
  title: string
  description: string
  severity: Severity
  service: string
  firedAt: Date
  state: 'firing' | 'acknowledged' | 'resolved'
  rule: string
}

export const alerts: AlertEvent[] = [
  { id: 'a1', title: 'Billing unavailable', description: '100% of /charge requests failing for 7 minutes', severity: 'critical', service: 'billing', firedAt: ago(7), state: 'firing', rule: 'error_rate > 5% for 5m' },
  { id: 'a2', title: 'Checkout p95 above SLO', description: 'p95 612 ms > 300 ms for 15 minutes', severity: 'warning', service: 'checkout', firedAt: ago(16), state: 'firing', rule: 'p95_latency > 300ms for 10m' },
  { id: 'a3', title: 'Disk usage above 85%', description: 'node-7 /var/lib/docker at 88%', severity: 'warning', service: 'platform', firedAt: ago(52), state: 'acknowledged', rule: 'disk_used > 85%' },
  { id: 'a4', title: 'Certificate expires in 12 days', description: 'api.acme.io TLS certificate', severity: 'info', service: 'api-gateway', firedAt: ago(180), state: 'firing', rule: 'cert_expiry < 14d' },
  { id: 'a5', title: 'Auth latency back to normal', description: 'p95 < 120 ms for 15 minutes', severity: 'warning', service: 'auth', firedAt: ago(320), state: 'resolved', rule: 'p95_latency > 120ms for 10m' },
]

export const hosts = Array.from({ length: 9 }, (_, i) => {
  const r = rng(900 + i)
  r() // consecutive small seeds make the first draw near zero: skip it
  return { id: `node-${i + 1}`, zone: ['eu-west-1a', 'eu-west-1b', 'ap-southeast-1a'][i % 3], cpu: Math.round(20 + r() * 75), mem: Math.round(35 + r() * 60), disk: i === 6 ? 88 : Math.round(20 + r() * 60), pods: Math.round(8 + r() * 30), net: [4, 3, 4, 2, 4, 3, 1, 4, 3][i % 9] }
})
