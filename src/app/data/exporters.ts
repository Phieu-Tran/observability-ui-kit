// What Prometheus scrapes, host by host, and the PromQL behind the infrastructure pages. Each query is written for the
// real exporter and has a deterministic mock in the shape Prometheus returns:
// node_exporter, windows_exporter (0.30+ names), postgres_exporter, redis_exporter, mongodb_exporter (percona),
// kafka_exporter (danielqsj), elasticsearch_exporter, Graylog's built-in exporter (:9833, gl_* core mapping),
// blackbox_exporter and domain_exporter (caarlos0).
import { infraHosts } from './infra'
import { nowSeconds, type PromQuery, type PromSample, type PromSeries, type ScrapeTarget, type TsdbStatus } from './prom'
import { rng, walk } from './seed'

export type Tech = 'node' | 'windows' | 'postgres' | 'redis' | 'mongodb' | 'kafka' | 'elasticsearch' | 'graylog'

export const TECH: Record<Tech, { label: string; port: number; exporter: string }> = {
  node: { label: 'Linux', port: 9100, exporter: 'node_exporter' },
  windows: { label: 'Windows', port: 9182, exporter: 'windows_exporter' },
  postgres: { label: 'PostgreSQL', port: 9187, exporter: 'postgres_exporter' },
  redis: { label: 'Redis', port: 9121, exporter: 'redis_exporter' },
  mongodb: { label: 'MongoDB', port: 9216, exporter: 'mongodb_exporter' },
  kafka: { label: 'Kafka', port: 9308, exporter: 'kafka_exporter' },
  elasticsearch: { label: 'Elasticsearch', port: 9114, exporter: 'elasticsearch_exporter' },
  graylog: { label: 'Graylog', port: 9833, exporter: 'Graylog metrics' },
}
/** Order of the tabs on a host page and of the filters in the service view. */
export const TECH_ORDER: Tech[] = ['node', 'windows', 'postgres', 'redis', 'mongodb', 'kafka', 'elasticsearch', 'graylog']

/** One scrape target, as `up` reports it. `role` is what the service view shows (primary, replica, master…). */
export interface Target {
  host: string
  job: Tech
  instance: string
  up: 0 | 1
  role?: string
}

// Which services run where: most hosts only have the OS exporter, some run one service, a few several.
const SERVICES: Record<string, { job: Tech; up?: 0; role?: string }[]> = {
  'sgp-pg-01': [{ job: 'postgres', role: 'primary · billing' }],
  'sgp-pg-02': [{ job: 'postgres', up: 0, role: 'replica · billing' }],
  'sgp-pg-03': [{ job: 'postgres', role: 'primary · checkout' }, { job: 'redis', role: 'master · sessions' }],
  'sgp-pg-04': [{ job: 'mongodb', role: 'PRIMARY · rs0' }],
  'sgp-vm-01': [{ job: 'kafka', role: '3 brokers' }],
  'sgp-vm-02': [{ job: 'elasticsearch', role: 'cluster es-logs' }],
  'sgp-vm-03': [{ job: 'graylog', role: 'leader' }, { job: 'mongodb', role: 'SECONDARY · rs0' }],
  'sgp-vm-04': [{ job: 'graylog' }, { job: 'mongodb', role: 'RECOVERING · rs0' }],
  'fra-redis-01': [{ job: 'redis', role: 'master · cart' }],
  'fra-redis-02': [{ job: 'redis', role: 'slave · cart' }],
  'fra-redis-03': [{ job: 'redis', role: 'slave · cart' }],
}

/** Hosts where nobody installed node_exporter yet: the coverage matrix shows them as gaps. */
export const NO_OS_EXPORTER = new Set(['fra-nfs-02', 'fra-vm-06'])

export const TARGETS: Target[] = infraHosts.flatMap((h) => {
  if (h.kind === 'Network') return []
  if (NO_OS_EXPORTER.has(h.id)) return (SERVICES[h.id] ?? []).map((x) => ({ host: h.id, job: x.job, instance: `${h.id}:${TECH[x.job].port}`, up: x.up ?? 1, role: x.role })) as Target[]
  const os: Target = { host: h.id, job: h.os.startsWith('Windows') ? 'windows' : 'node', instance: `${h.id}:${h.os.startsWith('Windows') ? 9182 : 9100}`, up: h.status === 'unknown' ? 0 : 1 }
  return [os, ...(SERVICES[h.id] ?? []).map((x) => ({ host: h.id, job: x.job, instance: `${h.id}:${TECH[x.job].port}`, up: x.up ?? 1, role: x.role }))] as Target[]
})

const host = (instance: string) => instance.split(':')[0]
const targetsOf = (job: Tech) => TARGETS.filter((t) => t.job === job)
const s = (metric: Record<string, string>, value: number): PromSample => ({ metric, value })
/** `walk` keeps one decimal, so small units (seconds, ratios) are walked in thousandths and scaled back. */
const series = (metric: Record<string, string>, seed: number, n: number, base: number, spread: number, min = 0, max = Infinity): PromSeries => {
  const k = Math.abs(base) < 10 ? 1000 : 1
  return { metric, values: walk(seed, n, base * k, spread * k, min * k, max * k).map((v) => v / k) }
}
/** A series that drifts upward over the range (lag piling up, disk filling). */
const climbing = (metric: Record<string, string>, seed: number, n: number, from: number, to: number): PromSeries => {
  const r = rng(seed)
  return { metric, values: Array.from({ length: n }, (_, i) => Math.round((from + ((to - from) * i) / Math.max(1, n - 1)) * (0.94 + r() * 0.12))) }
}
const seedOf = (str: string) => [...str].reduce((a, c) => a + c.charCodeAt(0), 0)

/** Every scrape target and whether it answered: the host pages discover services from this. */
export const UP: PromQuery = { id: 'up', promql: 'up', help: 'One series per scrape target; job says which exporter, instance which host.', mockInstant: () => TARGETS.map((t) => s({ job: t.job, instance: t.instance }, t.up)) }

// Scrape configs name jobs freely ("node-exporter", "pg_exporter", "wmi"…): match on the usual words, first hit wins.
const JOB_WORDS: [Tech, RegExp][] = [
  ['windows', /windows|wmi/i],
  ['node', /node/i],
  ['postgres', /postgres|\bpg/i],
  ['redis', /redis/i],
  ['mongodb', /mongo/i],
  ['kafka', /kafka/i],
  ['elasticsearch', /elastic|\bes\b/i],
  ['graylog', /graylog/i],
]
/** Which exporter a `job` label is; undefined for jobs these pages don't draw (blackbox, kube-state…). */
export const techOf = (job: string | undefined): Tech | undefined => (job ? JOB_WORDS.find(([, re]) => re.test(job))?.[0] : undefined)

/** Last scrape of every target, with the error Prometheus saw when it failed. */
export const scrapeMock = (): ScrapeTarget[] =>
  TARGETS.map((t, i) => {
    const down = !t.up
    const error = !down
      ? ''
      : t.job === 'node' || t.job === 'windows'
        ? `Get "http://${t.instance}/metrics": context deadline exceeded`
        : `Get "http://${t.instance}/metrics": dial tcp ${t.instance}: connect: connection refused`
    return { job: t.job, instance: t.instance, health: down ? 'down' : 'up', lastScrapeAgo: 1 + ((i * 7) % 14), lastScrapeDuration: down ? 10 : t.job === 'postgres' || t.job === 'mongodb' ? 0.18 + (i % 5) * 0.04 : 0.012 + (i % 9) * 0.004, lastError: error, scrapeInterval: '15s' }
  })

// ------------------------------------------------------------------------------------------------------------------
// Signals for metric correlations: a few telling series per exporter. `$host` is replaced by the host name.

/** The demo host with a spike (CPU, Postgres locks…) in the last hour, for metric correlations. */
export const SPIKE_HOST = 'sgp-pg-03'
/** 0 outside the spike window, 1 inside it, ramps at the edges (points ~63–76 % of the range). */
export function bump(i: number, n: number) {
  const a = Math.round(n * 0.63)
  const b = Math.round(n * 0.76)
  if (i < a - 1 || i > b + 1) return 0
  if (i === a - 1 || i === b + 1) return 0.35
  return 1
}

export interface Signal {
  id: string
  name: string
  tech: Tech
  promql: string
  base: number
  spread: number
  /** How much it moves in the spike, as a share of base (negative: drops). */
  spike: number
  unit?: 'bytes' | 'pct' | 'num'
}

export const SIGNALS: Signal[] = [
  { id: 'load', name: 'node_load1', tech: 'node', promql: 'node_load1{instance=~"$host:.*"}', base: 2.1, spread: 0.3, spike: 1.9 },
  { id: 'ctx', name: 'context switches /s', tech: 'node', promql: 'rate(node_context_switches_total{instance=~"$host:.*"}[5m])', base: 18000, spread: 1500, spike: 1.1 },
  { id: 'diskw', name: 'disk written /s', tech: 'node', promql: 'sum(rate(node_disk_written_bytes_total{instance=~"$host:.*"}[5m]))', base: 42e6, spread: 5e6, spike: 2.6, unit: 'bytes' },
  { id: 'memfree', name: 'memory available', tech: 'node', promql: 'node_memory_MemAvailable_bytes{instance=~"$host:.*"}', base: 9.4e9, spread: 0.12e9, spike: -0.22, unit: 'bytes' },
  { id: 'rx', name: 'network received /s', tech: 'node', promql: 'sum(rate(node_network_receive_bytes_total{instance=~"$host:.*",device!~"lo"}[5m]))', base: 6e6, spread: 0.8e6, spike: 0.35, unit: 'bytes' },
  { id: 'retrans', name: 'TCP retransmits /s', tech: 'node', promql: 'rate(node_netstat_Tcp_RetransSegs{instance=~"$host:.*"}[5m])', base: 3, spread: 1, spike: 0 },
  { id: 'fd', name: 'open file descriptors', tech: 'node', promql: 'node_filefd_allocated{instance=~"$host:.*"}', base: 5400, spread: 120, spike: 0 },
  { id: 'majflt', name: 'major page faults /s', tech: 'node', promql: 'rate(node_vmstat_pgmajfault{instance=~"$host:.*"}[5m])', base: 0.4, spread: 0.2, spike: 0 },
  { id: 'pgconn', name: 'pg_stat_activity_count', tech: 'postgres', promql: 'sum(pg_stat_activity_count{instance=~"$host:.*"})', base: 82, spread: 4, spike: 0.9 },
  { id: 'pglocks', name: 'pg_locks_count', tech: 'postgres', promql: 'sum(pg_locks_count{instance=~"$host:.*"})', base: 40, spread: 5, spike: 5.5 },
  { id: 'pgtps', name: 'transactions /s', tech: 'postgres', promql: 'sum(rate(pg_stat_database_xact_commit{instance=~"$host:.*"}[5m]))', base: 620, spread: 40, spike: 0.55 },
  { id: 'pgfetch', name: 'rows fetched /s', tech: 'postgres', promql: 'sum(rate(pg_stat_database_tup_fetched{instance=~"$host:.*"}[5m]))', base: 52000, spread: 4000, spike: 1.8 },
  { id: 'pgdead', name: 'deadlocks /s', tech: 'postgres', promql: 'sum(rate(pg_stat_database_deadlocks{instance=~"$host:.*"}[5m]))', base: 0.01, spread: 0.01, spike: 0 },
  { id: 'rcmd', name: 'redis commands /s', tech: 'redis', promql: 'rate(redis_commands_processed_total{instance=~"$host:.*"}[5m])', base: 9100, spread: 500, spike: 0.05 },
  { id: 'rclients', name: 'redis_connected_clients', tech: 'redis', promql: 'redis_connected_clients{instance=~"$host:.*"}', base: 210, spread: 8, spike: 0.12 },
  { id: 'rmem', name: 'redis_memory_used_bytes', tech: 'redis', promql: 'redis_memory_used_bytes{instance=~"$host:.*"}', base: 3.7e9, spread: 0.02e9, spike: 0, unit: 'bytes' },
]

/** The signal as a range query for one host; its mock spikes on SPIKE_HOST only. */
export const signalQuery = (sig: Signal, hostId: string): PromQuery => ({
  id: `sig.${sig.id}.${hostId}`,
  promql: sig.promql.replaceAll('$host', hostId),
  mockRange: (n: number) => {
    const noise = walk(seedOf(hostId + sig.id), n, 0, 1)
    return [{ metric: { instance: hostId }, values: noise.map((v, i) => Math.max(0, sig.base + v * sig.spread + (hostId === SPIKE_HOST ? sig.base * sig.spike * bump(i, n) : 0))) }]
  },
})

/** Services discovered on a host from `up`. */
export const servicesOn = (samples: PromSample[], hostId: string) => {
  const mine = samples.filter((x) => host(x.metric.instance) === hostId)
  return TECH_ORDER.flatMap((tech) => {
    const hit = mine.find((x) => techOf(x.metric.job) === tech)
    return hit ? [{ tech, instance: hit.metric.instance, up: hit.value === 1 }] : []
  })
}

// ------------------------------------------------------------------------------------------------------------------
// node_exporter · windows_exporter

const H = new Map(infraHosts.map((h) => [h.id, h]))

const fsMock = (): PromSample[] =>
  targetsOf('node').flatMap((t) => {
    const h = H.get(t.host)
    const mounts = t.host.includes('-pg-') ? ['/', '/var/lib/postgresql'] : t.host.includes('redis') ? ['/', '/var/lib/redis'] : t.host.includes('nfs') ? ['/', '/mnt/tank'] : t.host.includes('k8s') ? ['/', '/var/lib/kubelet'] : ['/']
    return mounts.map((m, i) => s({ instance: t.instance, mountpoint: m, device: i ? '/dev/nvme1n1' : '/dev/nvme0n1p2', fstype: 'ext4' }, ((h?.disk ?? 40) - i * 9 + (i ? 22 : 0)) / 100))
  })

export const NODE = {
  cpu: {
    id: 'node.cpu',
    promql: '1 - avg by (instance) (rate(node_cpu_seconds_total{mode="idle"}[5m]))',
    mockRange: (n: number) =>
      targetsOf('node').map((t) => ({
        metric: { instance: t.instance },
        values: (H.get(t.host)?.cpuTrend ?? walk(seedOf(t.host), n, 30, 8, 0, 100)).slice(-n).map((v, i) => Math.min(1, v / 100 + (t.host === SPIKE_HOST ? 0.42 * bump(i, n) : 0))),
      })),
  },
  mem: { id: 'node.mem', promql: '1 - node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes', mockInstant: () => targetsOf('node').map((t) => s({ instance: t.instance }, (H.get(t.host)?.mem ?? 40) / 100)) },
  load: { id: 'node.load', promql: 'node_load1 / on (instance) count by (instance) (node_cpu_seconds_total{mode="idle"})', help: 'Load per CPU core; above 1 means work is queuing.', mockInstant: () => targetsOf('node').map((t) => s({ instance: t.instance }, (H.get(t.host)?.cpu ?? 30) / 85)) },
  fs: {
    id: 'node.fs',
    promql: '1 - node_filesystem_avail_bytes{fstype!~"tmpfs|overlay|squashfs"} / node_filesystem_size_bytes{fstype!~"tmpfs|overlay|squashfs"}',
    help: 'Used share of every real filesystem.',
    mockInstant: () => fsMock(),
  },
  fsHistory: {
    id: 'node.fsHistory',
    promql: '1 - node_filesystem_avail_bytes{fstype!~"tmpfs|overlay|squashfs"} / node_filesystem_size_bytes{fstype!~"tmpfs|overlay|squashfs"}',
    help: 'Used share per filesystem over the history window; the forecast fits a line through it.',
    mockRange: (n: number) =>
      fsMock().map((f) => {
        const host = f.metric.instance.split(':')[0]
        const data = f.metric.mountpoint !== '/'
        // Data mounts on databases grow by a few tenths of a percent a day; system disks barely move.
        const perStep = (data ? 0.0042 + (seedOf(host) % 5) * 0.0011 : 0.0006 + (seedOf(host) % 3) * 0.0003) * (host.includes('-pg-') ? 1 : 0.6)
        const noise = walk(seedOf(host + f.metric.mountpoint), n, 0, 2.4).map((v) => v / 100)
        // A cleanup (old WAL, rotated logs) a week ago gives the history a step down, as real disks have.
        const cleanup = (i: number) => (data && i >= Math.round(n * 0.45) ? -0.03 : 0)
        return { metric: f.metric, values: Array.from({ length: n }, (_, i) => Math.max(0, f.value - perStep * (n - 1 - i) + noise[i] * 0.5 + cleanup(i) - cleanup(n - 1))) }
      }),
  },
  memHistory: {
    id: 'node.memHistory',
    promql: '1 - node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes',
    help: 'Used memory over the history window.',
    mockRange: (n: number) =>
      targetsOf('node').map((t) => {
        const end = (H.get(t.host)?.mem ?? 40) / 100
        const noise = walk(seedOf(t.host) + 3, n, 0, 2).map((v) => v / 100)
        return { metric: { instance: t.instance }, values: Array.from({ length: n }, (_, i) => Math.min(1, Math.max(0, end - 0.0009 * (n - 1 - i) + noise[i]))) }
      }),
  },
  failedUnits: {
    id: 'node.failedUnits',
    promql: 'node_systemd_unit_state{state="failed"} == 1',
    help: 'systemd units in the failed state (exporter flag --collector.systemd).',
    mockInstant: () => [s({ instance: 'sgp-pg-02:9100', name: 'postgresql@17-main.service', state: 'failed' }, 1), s({ instance: 'sgp-k8s-07:9100', name: 'kubelet.service', state: 'failed' }, 1), s({ instance: 'fra-vm-05:9100', name: 'logrotate.service', state: 'failed' }, 1)],
  },
  clock: { id: 'node.clock', promql: 'node_timex_offset_seconds', help: 'Clock offset reported by the kernel (NTP / chrony).', mockInstant: () => targetsOf('node').map((t, i) => s({ instance: t.instance }, t.host === 'sgp-vm-08' ? 0.41 : ((i % 7) - 3) * 0.0004)) },
  uptime: { id: 'node.uptime', promql: 'time() - node_boot_time_seconds', mockInstant: () => targetsOf('node').map((t) => s({ instance: t.instance }, (H.get(t.host)?.uptimeDays ?? 30) * 86400)) },
  net: {
    id: 'node.net',
    promql: 'sum by (instance) (rate(node_network_receive_bytes_total{device!~"lo|veth.*|cali.*"}[5m]))',
    mockRange: (n: number) => targetsOf('node').map((t) => series({ instance: t.instance }, seedOf(t.host) + 77, n, 4e6 + (seedOf(t.host) % 9) * 1e6, 8e5, 0)),
  },
} satisfies Record<string, PromQuery>

export const WIN = {
  cpu: {
    id: 'win.cpu',
    promql: '1 - avg by (instance) (rate(windows_cpu_time_total{mode="idle"}[5m]))',
    mockRange: (n: number) => targetsOf('windows').map((t) => ({ metric: { instance: t.instance }, values: (H.get(t.host)?.cpuTrend ?? []).slice(-n).map((v) => v / 100) })),
  },
  mem: { id: 'win.mem', promql: '1 - windows_memory_physical_free_bytes / windows_memory_physical_total_bytes', mockInstant: () => targetsOf('windows').map((t) => s({ instance: t.instance }, (H.get(t.host)?.mem ?? 50) / 100)) },
  disk: {
    id: 'win.disk',
    promql: '1 - windows_logical_disk_free_bytes{volume!~"HarddiskVolume.*"} / windows_logical_disk_size_bytes{volume!~"HarddiskVolume.*"}',
    mockInstant: () => targetsOf('windows').flatMap((t) => [s({ instance: t.instance, volume: 'C:' }, (H.get(t.host)?.disk ?? 50) / 100), s({ instance: t.instance, volume: 'D:' }, 0.37)]),
  },
  services: {
    id: 'win.services',
    promql: 'windows_service_state{state!="running"} == 1 and on (instance, name) windows_service_start_mode{start_mode="auto"} == 1',
    help: 'Automatic services that are not running.',
    mockInstant: () => [s({ instance: 'hcm-win-02:9182', name: 'Spooler', state: 'stopped' }, 1), s({ instance: 'hcm-win-03:9182', name: 'wuauserv', state: 'stop_pending' }, 1)],
  },
  uptime: { id: 'win.uptime', promql: 'time() - windows_system_boot_time_timestamp_seconds', mockInstant: () => targetsOf('windows').map((t) => s({ instance: t.instance }, (H.get(t.host)?.uptimeDays ?? 10) * 86400)) },
  pendingReboot: { id: 'win.reboot', promql: 'windows_os_info * 0 + on (instance) (time() - windows_system_boot_time_timestamp_seconds > 30 * 86400)', help: 'Hosts not rebooted for 30 days (patching).', mockInstant: () => [] },
} satisfies Record<string, PromQuery>

// ------------------------------------------------------------------------------------------------------------------
// PostgreSQL · postgres_exporter

const pg = () => targetsOf('postgres')
export const PG = {
  connections: {
    id: 'pg.connections',
    promql: 'sum by (instance) (pg_stat_database_numbackends) / on (instance) max by (instance) (pg_settings_max_connections)',
    help: 'Connections in use as a share of max_connections.',
    mockInstant: () => pg().filter((t) => t.up).map((t, i) => s({ instance: t.instance }, [0.86, 0.41][i] ?? 0.3)),
  },
  tps: {
    id: 'pg.tps',
    promql: 'sum by (instance) (rate(pg_stat_database_xact_commit[5m]) + rate(pg_stat_database_xact_rollback[5m]))',
    help: 'Commits plus rollbacks, all databases on the server.',
    mockRange: (n: number) => pg().filter((t) => t.up).map((t, i) => series({ instance: t.instance }, 501 + i, n, [1840, 620][i] ?? 300, [160, 60][i] ?? 30)),
  },
  cacheHit: {
    id: 'pg.cacheHit',
    promql: 'sum by (instance) (rate(pg_stat_database_blks_hit[5m])) / (sum by (instance) (rate(pg_stat_database_blks_hit[5m])) + sum by (instance) (rate(pg_stat_database_blks_read[5m])))',
    help: 'Share of block reads served from shared buffers.',
    mockInstant: () => pg().filter((t) => t.up).map((t, i) => s({ instance: t.instance }, [0.962, 0.994][i] ?? 0.98)),
  },
  replicationLag: {
    id: 'pg.replicationLag',
    promql: 'pg_replication_lag_seconds',
    help: 'Seconds a replica is behind its primary (replicas only).',
    mockRange: (n: number) => pg().filter((t) => t.role?.startsWith('replica')).map((t) => climbing({ instance: t.instance }, 503, n, 2, 340)),
  },
  activity: {
    id: 'pg.activity',
    promql: 'sum by (instance, state) (pg_stat_activity_count)',
    help: 'Backends by state.',
    mockInstant: () =>
      pg()
        .filter((t) => t.up)
        .flatMap((t, i) => ['active', 'idle', 'idle in transaction'].map((st, j) => s({ instance: t.instance, state: st }, [[61, 88, 23], [12, 70, 0]][i]?.[j] ?? 5))),
  },
  dbSize: {
    id: 'pg.dbSize',
    promql: 'pg_database_size_bytes',
    mockInstant: () => pg().flatMap((t, i) => (i === 0 || i === 1 ? [['billing', 182e9], ['ledger', 64e9]] : [['checkout', 41e9], ['carts', 9e9]]).map(([d, v]) => s({ instance: t.instance, datname: String(d) }, Number(v)))),
  },
  slowQueries: {
    id: 'pg.slowQueries',
    promql: 'topk(10, rate(pg_stat_statements_seconds_total[$range]) / rate(pg_stat_statements_calls_total[$range])) * on (queryid) group_left (query) pg_stat_statements_query_id',
    help: 'Mean time per call from pg_stat_statements (exporter flags --collector.stat_statements and --collector.stat_statements.include_query).',
    mockInstant: () =>
      (
        [
          [0, 'billing', 'SELECT * FROM invoices WHERE customer_id = $1 ORDER BY created_at DESC', 1.84, 4210],
          [0, 'billing', 'UPDATE ledger_entries SET settled = true WHERE batch_id = $1', 0.92, 860],
          [2, 'checkout', 'SELECT c.*, i.* FROM carts c JOIN cart_items i ON i.cart_id = c.id WHERE c.user_id = $1', 0.41, 18_300],
          [0, 'billing', 'INSERT INTO payment_attempts (...) VALUES (...)', 0.12, 52_000],
          [2, 'checkout', 'SELECT count(*) FROM orders WHERE status = $1 AND created_at > $2', 0.09, 2_100],
        ] as const
      ).map(([ti, datname, query, mean, calls], i) => s({ instance: pg()[ti].instance, datname, queryid: `${4_820_000 + i * 7919}`, query, calls: String(calls) }, mean)),
  },
} satisfies Record<string, PromQuery>

// ------------------------------------------------------------------------------------------------------------------
// Redis · redis_exporter

const rd = () => targetsOf('redis')
export const REDIS = {
  memory: { id: 'redis.memory', promql: 'redis_memory_used_bytes / redis_memory_max_bytes', help: 'Memory used against maxmemory.', mockInstant: () => rd().map((t) => s({ instance: t.instance }, t.role?.includes('sessions') ? 0.93 : 0.7)) },
  clients: { id: 'redis.clients', promql: 'redis_connected_clients', mockInstant: () => rd().map((t, i) => s({ instance: t.instance }, [1260, 412, 38, 41][i] ?? 20)) },
  hitRatio: {
    id: 'redis.hitRatio',
    promql: 'rate(redis_keyspace_hits_total[5m]) / (rate(redis_keyspace_hits_total[5m]) + rate(redis_keyspace_misses_total[5m]))',
    mockRange: (n: number) => rd().map((t) => series({ instance: t.instance }, seedOf(t.host) + 601, n, t.role?.includes('sessions') ? 0.88 : 0.97, 0.015, 0, 1)),
  },
  ops: { id: 'redis.ops', promql: 'rate(redis_commands_processed_total[5m])', mockRange: (n: number) => rd().map((t) => series({ instance: t.instance }, seedOf(t.host) + 603, n, t.role?.startsWith('master') ? 21_000 : 900, 1_500)) },
  evictions: {
    id: 'redis.evictions',
    promql: 'rate(redis_evicted_keys_total[5m])',
    help: 'Keys evicted by the maxmemory policy, per second.',
    mockRange: (n: number) => rd().map((t) => (t.role?.includes('sessions') ? climbing({ instance: t.instance }, 606, n, 2, 140) : series({ instance: t.instance }, seedOf(t.host) + 605, n, 0, 0.2, 0))),
  },
  keys: { id: 'redis.keys', promql: 'sum by (instance) (redis_db_keys)', mockInstant: () => rd().map((t) => s({ instance: t.instance }, t.role?.includes('sessions') ? 860_000 : 2_140_000)) },
} satisfies Record<string, PromQuery>

// ------------------------------------------------------------------------------------------------------------------
// MongoDB · percona mongodb_exporter

const mg = () => targetsOf('mongodb')
export const MONGO = {
  members: {
    id: 'mongo.members',
    promql: 'mongodb_rs_members_state',
    help: 'Replica set members; member_state is PRIMARY, SECONDARY, RECOVERING…',
    mockInstant: () => mg().flatMap((t) => mg().map((m) => s({ instance: t.instance, rs_nm: 'rs0', member_idx: `${m.host}:27017`, member_state: m.role!.split(' ')[0] }, m.role!.startsWith('PRIMARY') ? 1 : m.role!.startsWith('SECONDARY') ? 2 : 3))),
  },
  replicationLag: {
    id: 'mongo.replicationLag',
    promql: 'max(mongodb_rs_members_optimeDate{member_state="PRIMARY"}) - on () group_right mongodb_rs_members_optimeDate{member_state!="PRIMARY"}',
    help: 'Milliseconds each member is behind the primary.',
    mockInstant: () => mg().filter((m) => !m.role!.startsWith('PRIMARY')).map((m) => s({ member_idx: `${m.host}:27017` }, m.role!.startsWith('RECOVERING') ? 94_000 : 120)),
  },
  connections: { id: 'mongo.connections', promql: 'mongodb_ss_connections{conn_type="current"}', mockInstant: () => mg().map((t, i) => s({ instance: t.instance }, [642, 118, 9][i] ?? 10)) },
  opcounters: {
    id: 'mongo.opcounters',
    promql: 'sum by (instance, legacy_op_type) (rate(mongodb_ss_opcounters[5m]))',
    mockRange: (n: number) => mg().flatMap((t, ti) => ['query', 'insert', 'update', 'command'].map((op, i) => series({ instance: t.instance, legacy_op_type: op }, 801 + i + ti * 10, n, ([1900, 420, 610, 1400][i] * (ti ? 0.2 : 1)), [180, 60, 70, 120][i] * (ti ? 0.2 : 1), 0))),
  },
  memory: { id: 'mongo.memory', promql: 'mongodb_ss_mem_resident * 1024 * 1024', mockInstant: () => mg().map((t, i) => s({ instance: t.instance }, [11.2e9, 10.9e9, 4.1e9][i] ?? 2e9)) },
} satisfies Record<string, PromQuery>

// ------------------------------------------------------------------------------------------------------------------
// Kafka · kafka_exporter (one exporter per cluster)

const GROUPS = [
  { group: 'billing-events', topic: 'payments', lag: [12, 9, 15, 8] },
  { group: 'search-indexer', topic: 'catalog-updates', lag: [48_200, 51_900, 46_700, 50_100] },
  { group: 'notifications-worker', topic: 'notifications', lag: [140, 90, 210, 160] },
  { group: 'recommendations', topic: 'clickstream', lag: [3_100, 2_900, 3_400, 2_700] },
]
const kx = () => targetsOf('kafka')[0]?.instance ?? 'kafka:9308'
export const KAFKA = {
  brokers: { id: 'kafka.brokers', promql: 'kafka_brokers', mockInstant: () => [s({ instance: kx() }, 3)] },
  underReplicated: { id: 'kafka.underReplicated', promql: 'sum by (instance) (kafka_topic_partition_under_replicated_partition)', help: 'Partitions missing replicas. Should be 0.', mockInstant: () => [s({ instance: kx() }, 2)] },
  lag: { id: 'kafka.lag', promql: 'sum by (consumergroup, topic) (kafka_consumergroup_lag)', help: 'Messages each consumer group is behind, per topic.', mockInstant: () => GROUPS.map((g) => s({ instance: kx(), consumergroup: g.group, topic: g.topic }, g.lag.reduce((a, b) => a + b, 0))) },
  lagByPartition: { id: 'kafka.lagByPartition', promql: 'kafka_consumergroup_lag', mockInstant: () => GROUPS.flatMap((g) => g.lag.map((v, p) => s({ instance: kx(), consumergroup: g.group, topic: g.topic, partition: String(p) }, v))) },
  lagTrend: {
    id: 'kafka.lagTrend',
    promql: 'sum by (consumergroup) (kafka_consumergroup_lag)',
    mockRange: (n: number) => [climbing({ consumergroup: 'search-indexer' }, 701, n, 4_000, 196_900), series({ consumergroup: 'recommendations' }, 702, n, 12_000, 900, 0), series({ consumergroup: 'notifications-worker' }, 703, n, 600, 120, 0), series({ consumergroup: 'billing-events' }, 704, n, 40, 10, 0)],
  },
  produceRate: { id: 'kafka.produceRate', promql: 'sum by (topic) (rate(kafka_topic_partition_current_offset[5m]))', mockRange: (n: number) => GROUPS.map((g, i) => series({ topic: g.topic }, 710 + i, n, [320, 90, 140, 2_400][i], [40, 30, 20, 200][i], 0)) },
} satisfies Record<string, PromQuery>

// ------------------------------------------------------------------------------------------------------------------
// Elasticsearch · elasticsearch_exporter

const ex = () => targetsOf('elasticsearch')[0]?.instance ?? 'es:9114'
export const ES = {
  health: { id: 'es.health', promql: 'elasticsearch_cluster_health_status == 1', help: 'The current colour is the series with value 1.', mockInstant: () => [s({ instance: ex(), cluster: 'es-logs', color: 'yellow' }, 1)] },
  nodes: { id: 'es.nodes', promql: 'elasticsearch_cluster_health_number_of_nodes', mockInstant: () => [s({ instance: ex(), cluster: 'es-logs' }, 5)] },
  shards: {
    id: 'es.shards',
    promql: '{__name__=~"elasticsearch_cluster_health_(active|relocating|initializing|unassigned)_shards"}',
    mockInstant: () => [
      s({ __name__: 'elasticsearch_cluster_health_active_shards', cluster: 'es-logs' }, 1_184),
      s({ __name__: 'elasticsearch_cluster_health_relocating_shards', cluster: 'es-logs' }, 2),
      s({ __name__: 'elasticsearch_cluster_health_initializing_shards', cluster: 'es-logs' }, 4),
      s({ __name__: 'elasticsearch_cluster_health_unassigned_shards', cluster: 'es-logs' }, 12),
    ],
  },
  heap: {
    id: 'es.heap',
    promql: 'elasticsearch_jvm_memory_used_bytes{area="heap"} / elasticsearch_jvm_memory_max_bytes{area="heap"}',
    mockInstant: () => ['es-data-0', 'es-data-1', 'es-data-2', 'es-master-0', 'es-master-1'].map((n, i) => s({ name: n, cluster: 'es-logs' }, [0.68, 0.74, 0.91, 0.32, 0.29][i])),
  },
  indexing: { id: 'es.indexing', promql: 'sum(rate(elasticsearch_indices_indexing_index_total[5m]))', mockRange: (n: number) => [series({ cluster: 'es-logs' }, 901, n, 14_200, 1_600, 0)] },
} satisfies Record<string, PromQuery>

// ------------------------------------------------------------------------------------------------------------------
// Graylog · built-in Prometheus exporter (check the names against a scrape of :9833 on your version)

export const GRAYLOG = {
  inputRate: { id: 'gl.input', promql: 'sum by (instance) (gl_input_throughput)', help: 'Messages per second received by the inputs of each node.', mockRange: (n: number) => targetsOf('graylog').map((t, i) => series({ instance: t.instance }, 1101 + i, n, [5_200, 3_200][i] ?? 1000, 600, 0)) },
  outputRate: { id: 'gl.output', promql: 'sum by (instance) (gl_output_throughput)', help: 'Messages per second written to the search backend.', mockRange: (n: number) => targetsOf('graylog').map((t, i) => series({ instance: t.instance }, 1111 + i, n, [5_100, 2_600][i] ?? 900, 600, 0)) },
  journal: { id: 'gl.journal', promql: 'gl_journal_size / gl_journal_size_limit', help: 'Journal utilisation. A growing journal means output cannot keep up.', mockInstant: () => targetsOf('graylog').map((t, i) => s({ instance: t.instance }, [0.08, 0.63][i] ?? 0.1)) },
  buffers: {
    id: 'gl.buffers',
    promql: 'gl_buffer_usage / gl_buffer_size',
    help: 'How full the input, process and output ring buffers are. A full process buffer means slow extractors or pipelines; a full output buffer means the search backend is slow.',
    mockInstant: () => targetsOf('graylog').flatMap((t, i) => (['input', 'process', 'output'] as const).map((type, j) => s({ instance: t.instance, type }, i ? [0.04, 0.31, 0.97][j] : [0.01, 0.06, 0.12][j]))),
  },
  heap: { id: 'gl.heap', promql: 'gl_jvm_memory_heap_used / gl_jvm_memory_heap_max', help: 'JVM heap of the Graylog server (check the metric names against /api/metrics/prometheus on your version).', mockInstant: () => targetsOf('graylog').map((t, i) => s({ instance: t.instance }, [0.46, 0.83][i] ?? 0.5)) },
  uncommitted: { id: 'gl.uncommitted', promql: 'gl_journal_entries_uncommitted', mockRange: (n: number) => targetsOf('graylog').map((t, i) => (i ? climbing({ instance: t.instance }, 1103, n, 20_000, 1_400_000) : series({ instance: t.instance }, 1104, n, 4_000, 1_000, 0))) },
} satisfies Record<string, PromQuery>

// Graylog REST API (not Prometheus): inputs, index sets, the search cluster. Shown as the API request in the inspector.

export interface GraylogInput {
  id: string
  title: string
  type: string
  port: number
  /** Which node runs it. */
  node: string
  state: 'RUNNING' | 'FAILED' | 'STARTING' | 'STOPPED'
  rate: number
  detail?: string
}

export const GRAYLOG_INPUTS: GraylogInput[] = [
  { id: 'in1', title: 'Syslog UDP', type: 'Syslog UDP', port: 514, node: 'sgp-vm-03', state: 'RUNNING', rate: 2_140 },
  { id: 'in2', title: 'Beats (filebeat, winlogbeat)', type: 'Beats', port: 5044, node: 'sgp-vm-03', state: 'RUNNING', rate: 1_980 },
  { id: 'in3', title: 'GELF TCP (apps)', type: 'GELF TCP', port: 12201, node: 'sgp-vm-03', state: 'RUNNING', rate: 560 },
  { id: 'in4', title: 'Syslog UDP', type: 'Syslog UDP', port: 514, node: 'sgp-vm-04', state: 'RUNNING', rate: 1_310 },
  { id: 'in5', title: 'Beats (filebeat, winlogbeat)', type: 'Beats', port: 5044, node: 'sgp-vm-04', state: 'RUNNING', rate: 1_720 },
  { id: 'in6', title: 'CEF UDP (FortiGate)', type: 'CEF UDP', port: 5555, node: 'sgp-vm-04', state: 'FAILED', rate: 0, detail: 'bind: address already in use (port 5555)' },
]

export interface IndexSet {
  id: string
  title: string
  prefix: string
  rotation: string
  retention: string
  indices: number
  sizeBytes: number
  shards: number
  replicas: number
  streams: string[]
}

export const INDEX_SETS: IndexSet[] = [
  { id: 'is1', title: 'Default index set', prefix: 'graylog', rotation: 'Daily (P1D)', retention: 'Delete, keep 30', indices: 30, sizeBytes: 412e9, shards: 4, replicas: 1, streams: ['All messages', 'Nginx access'] },
  { id: 'is2', title: 'Security events', prefix: 'security', rotation: 'Size, 20 GB', retention: 'Delete, keep 90', indices: 61, sizeBytes: 1.18e12, shards: 2, replicas: 1, streams: ['Windows Security · failed logons (4625)', 'CrowdSec decisions'] },
  { id: 'is3', title: 'Errors', prefix: 'errors', rotation: 'Daily (P1D)', retention: 'Delete, keep 14', indices: 14, sizeBytes: 21e9, shards: 1, replicas: 1, streams: ['Production · errors'] },
  { id: 'is4', title: 'Kubernetes', prefix: 'k8s', rotation: 'Daily (P1D)', retention: 'Close, keep 7 open', indices: 7, sizeBytes: 96e9, shards: 2, replicas: 0, streams: ['Kubernetes events'] },
]

/** What Graylog reports about its search cluster (/api/system/indexer/cluster/health). */
export const GRAYLOG_INDEXER = { cluster: 'es-logs', host: 'sgp-vm-02', status: 'yellow' as const, unassigned: 4, diskUsed: 0.78, watermarkLow: 0.85 }

export const GRAYLOG_STREAMS = [
  { id: '000000000000000000000001', title: 'All messages', rate: 8_400 },
  { id: '61b2a0f3c1e4', title: 'Production · errors', rate: 312 },
  { id: '61b7c2d1e0a9', title: 'Nginx access', rate: 5_100 },
  { id: '62c0b4e6a1f2', title: 'Windows Security · failed logons (4625)', rate: 18 },
  { id: '62c4d7e9b3a0', title: 'CrowdSec decisions', rate: 4 },
  { id: '6301e8f2c4b5', title: 'Kubernetes events', rate: 61 },
]

// ------------------------------------------------------------------------------------------------------------------
// blackbox_exporter + domain_exporter: endpoints rather than hosts; TCP and ICMP probes point at hosts.

export interface ProbeTarget {
  instance: string
  job: 'blackbox-http' | 'blackbox-tcp' | 'blackbox-icmp'
  /** The inventory host the probe points at, when it is one. */
  host?: string
  certDays?: number
  issuer?: string
  up: 0 | 1
  status?: number
}

export const PROBES: ProbeTarget[] = [
  { instance: 'https://app.acme.io/healthz', job: 'blackbox-http', certDays: 62, issuer: "Let's Encrypt R11", up: 1, status: 200 },
  { instance: 'https://api.acme.io/v1/ping', job: 'blackbox-http', certDays: 12, issuer: "Let's Encrypt R11", up: 1, status: 200 },
  { instance: 'https://status.acme.io', job: 'blackbox-http', certDays: 81, issuer: 'Google Trust Services WE1', up: 1, status: 200 },
  { instance: 'https://billing.acme.io/health', job: 'blackbox-http', certDays: 5, issuer: 'Sectigo RSA DV', up: 0, status: 502 },
  { instance: 'https://grafana.internal.acme.io', job: 'blackbox-http', certDays: -2, issuer: 'Acme Internal CA', up: 0, status: 0 },
  { instance: 'https://graylog.internal.acme.io', job: 'blackbox-http', host: 'sgp-vm-03', certDays: 140, issuer: 'Acme Internal CA', up: 1, status: 200 },
  { instance: 'https://mail.acme.io', job: 'blackbox-http', certDays: 190, issuer: 'DigiCert G2', up: 1, status: 200 },
  { instance: 'sgp-pg-01:5432', job: 'blackbox-tcp', host: 'sgp-pg-01', up: 1 },
  { instance: 'sgp-pg-02:5432', job: 'blackbox-tcp', host: 'sgp-pg-02', up: 0 },
  { instance: 'fra-redis-01:6379', job: 'blackbox-tcp', host: 'fra-redis-01', up: 1 },
  { instance: 'sgp-vm-01:9092', job: 'blackbox-tcp', host: 'sgp-vm-01', up: 1 },
  { instance: 'hcm-win-01:3389', job: 'blackbox-tcp', host: 'hcm-win-01', up: 1 },
  ...infraHosts.filter((h) => h.kind === 'Network').map((h) => ({ instance: h.id, job: 'blackbox-icmp' as const, host: h.id, up: (h.status === 'critical' ? 0 : 1) as 0 | 1 })),
]

export const DOMAINS = [
  { domain: 'acme.io', days: 214, ok: 1 },
  { domain: 'acme-status.com', days: 23, ok: 1 },
  { domain: 'acmeconsole.vn', days: 6, ok: 1 },
  { domain: 'acme-legacy.net', days: -3, ok: 1 },
  { domain: 'acme-cdn.io', days: 0, ok: 0 },
]

/**
 * Where the blackbox exporters run. Every location probes the same targets (Prometheus label `probe_location`), so a
 * target that fails from one place only points at the network path, not the target itself.
 */
export interface ProbeLocation {
  id: string
  city: string
  lat: number
  lon: number
  /** The exporter at this location is scraped (`up{job="blackbox", probe_location=…}`). */
  up: 0 | 1
  /** Targets that fail only when probed from here. */
  pathDown: string[]
}

export const PROBE_LOCATIONS: ProbeLocation[] = [
  { id: 'sgp', city: 'Singapore', lat: 1.35, lon: 103.82, up: 1, pathDown: [] },
  { id: 'hcm', city: 'Ho Chi Minh City', lat: 10.82, lon: 106.63, up: 1, pathDown: [] },
  { id: 'tyo', city: 'Tokyo', lat: 35.68, lon: 139.69, up: 1, pathDown: [] },
  { id: 'fra', city: 'Frankfurt', lat: 50.11, lon: 8.68, up: 1, pathDown: ['hcm-win-01:3389'] },
  { id: 'iad', city: 'Virginia', lat: 39.04, lon: -77.49, up: 1, pathDown: [] },
  { id: 'syd', city: 'Sydney', lat: -33.87, lon: 151.21, up: 0, pathDown: [] },
]

export const HTTP_PHASES = ['resolve', 'connect', 'tls', 'processing', 'transfer'] as const

export const BLACKBOX = {
  success: { id: 'bb.success', promql: 'probe_success', mockInstant: () => PROBES.map((p) => s({ instance: p.instance, job: p.job }, p.up)) },
  uptime: { id: 'bb.uptime', promql: 'avg_over_time(probe_success[$range])', help: 'Share of probes that succeeded in the range.', mockInstant: () => PROBES.map((p, i) => s({ instance: p.instance, job: p.job }, p.up ? 1 - (i % 3) * 0.0007 : 0.62 + (i % 4) * 0.05)) },
  duration: {
    id: 'bb.duration',
    promql: 'probe_duration_seconds',
    mockRange: (n: number) => PROBES.map((p, i) => series({ instance: p.instance, job: p.job }, 1001 + i, n, p.job === 'blackbox-icmp' ? 0.004 : p.job === 'blackbox-tcp' ? 0.012 : 0.18 + i * 0.03, p.job === 'blackbox-http' ? 0.04 : 0.002, 0.001)),
  },
  status: { id: 'bb.status', promql: 'probe_http_status_code', mockInstant: () => PROBES.filter((p) => p.status !== undefined).map((p) => s({ instance: p.instance }, p.status!)) },
  phases: {
    id: 'bb.phases',
    promql: 'probe_http_duration_seconds',
    help: 'Time per phase of the last HTTP probe.',
    mockInstant: () => PROBES.filter((p) => p.job === 'blackbox-http').flatMap((p, i) => HTTP_PHASES.map((ph, j) => s({ instance: p.instance, phase: ph }, [0.004 + i * 0.001, 0.011, 0.024, p.up ? 0.09 + i * 0.02 : 0.61, 0.006][j]))),
  },
  certExpiry: {
    id: 'bb.certExpiry',
    promql: '(probe_ssl_earliest_cert_expiry - time()) / 86400',
    help: 'Days until the earliest certificate in the chain expires.',
    mockInstant: () => PROBES.filter((p) => p.certDays !== undefined).map((p) => s({ instance: p.instance }, p.certDays!)),
  },
  certExpiryAt: { id: 'bb.certExpiryAt', promql: 'probe_ssl_earliest_cert_expiry', mockInstant: () => PROBES.filter((p) => p.certDays !== undefined).map((p) => s({ instance: p.instance }, nowSeconds() + p.certDays! * 86400)) },
  chain: {
    id: 'bb.chain',
    promql: 'probe_ssl_last_chain_info',
    help: 'Leaf certificate details as labels: subject, issuer, serial, SHA-256 fingerprint.',
    mockInstant: () =>
      PROBES.filter((p) => p.certDays !== undefined).map((p, i) =>
        s({ instance: p.instance, subject: `CN=${new URL(p.instance).hostname}`, issuer: `CN=${p.issuer}`, serialnumber: (0x4a3f00 + i * 4099).toString(16), fingerprint_sha256: Array.from({ length: 8 }, (_, k) => ((i * 37 + k * 53) % 256).toString(16).padStart(2, '0')).join(':') }, 1),
      ),
  },
  tls: { id: 'bb.tls', promql: 'probe_tls_version_info', mockInstant: () => PROBES.filter((p) => p.certDays !== undefined && p.up).map((p, i) => s({ instance: p.instance, version: i === 4 ? 'TLS 1.2' : 'TLS 1.3' }, 1)) },
  byLocation: {
    id: 'bb.byLocation',
    promql: 'sum by (probe_location) (probe_success)',
    help: 'Targets that answered, per probe location; compare with count by (probe_location) (probe_success).',
    mockInstant: () => PROBE_LOCATIONS.filter((l) => l.up).map((l) => s({ probe_location: l.id }, PROBES.filter((p) => p.up && !l.pathDown.includes(p.instance)).length)),
  },
  domainExpiry: { id: 'domain.expiry', promql: 'domain_expiry_days', help: 'domain_exporter: days until the registration expires.', mockInstant: () => DOMAINS.map((d) => s({ domain: d.domain }, d.days)) },
  domainProbe: { id: 'domain.probe', promql: 'domain_probe_success', help: '0 when the WHOIS lookup failed.', mockInstant: () => DOMAINS.map((d) => s({ domain: d.domain }, d.ok)) },
} satisfies Record<string, PromQuery>

// ------------------------------------------------------------------------------------------------------------------
// Prometheus itself: TSDB head and cardinality (Status › TSDB status).

export const tsdbMock = (): TsdbStatus => ({
  headStats: { numSeries: 1_842_310, numLabelPairs: 91_420, chunkCount: 3_910_550, minTime: nowSeconds() * 1000 - 2 * 3_600_000, maxTime: nowSeconds() * 1000 },
  seriesCountByMetricName: [
    { name: 'http_server_requests_seconds_bucket', value: 412_800 },
    { name: 'nginx_ingress_controller_request_duration_seconds_bucket', value: 186_400 },
    { name: 'kube_pod_container_status_waiting_reason', value: 96_200 },
    { name: 'node_systemd_unit_state', value: 74_100 },
    { name: 'container_memory_working_set_bytes', value: 61_900 },
    { name: 'pg_stat_statements_calls', value: 48_300 },
    { name: 'windows_service_state', value: 31_700 },
    { name: 'node_cpu_seconds_total', value: 24_800 },
    { name: 'kafka_consumergroup_lag', value: 12_100 },
    { name: 'probe_http_duration_seconds', value: 9_600 },
  ],
  labelValueCountByLabelName: [
    { name: 'uri', value: 38_210 },
    { name: 'queryid', value: 16_540 },
    { name: 'pod', value: 4_920 },
    { name: 'container_id', value: 4_870 },
    { name: 'name', value: 3_310 },
    { name: 'path', value: 1_840 },
    { name: 'instance', value: 412 },
    { name: 'le', value: 31 },
  ],
  memoryInBytesByLabelName: [
    { name: 'uri', value: 61e6 },
    { name: 'queryid', value: 22e6 },
    { name: 'container_id', value: 18e6 },
    { name: 'pod', value: 12e6 },
    { name: 'name', value: 6e6 },
    { name: 'instance', value: 2.1e6 },
  ],
  seriesCountByLabelValuePair: [
    { name: 'job=kubernetes-pods', value: 702_400 },
    { name: 'job=node', value: 318_900 },
    { name: 'namespace=checkout', value: 201_300 },
    { name: 'job=postgres', value: 96_800 },
    { name: 'job=windows', value: 58_200 },
  ],
})

export const HEAD_SERIES: PromQuery = {
  id: 'prom.headSeries',
  promql: 'prometheus_tsdb_head_series',
  help: 'Series in the head block. A steady climb means a label keeps getting new values.',
  mockRange: (n: number) => [climbing({ job: 'prometheus' }, 77, n, 1_520_000, 1_842_310)],
}
