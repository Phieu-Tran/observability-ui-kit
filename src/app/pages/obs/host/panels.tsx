// Panels of the host page, one set per exporter. Each panel reads named queries (src/app/data/exporters.ts) for this
// host's instance, and shows its PromQL. Layouts follow the common Grafana dashboards for each exporter
// (Node Exporter Full, PostgreSQL Database, Redis, Kafka Exporter Overview, MongoDB, Windows Exporter).
import type { ReactNode } from 'react'
import { Card, Meter, Table } from '@heroui/react'
import { CategoryBar } from '../../../../composites/category-bar/component'
import { StatusDot } from '../../../../composites/status-dot/component'
import { LogViewer, type LogEntry } from '../../../../domains/observability/log-viewer/component'
import { QueryInspector } from '../../../../domains/observability/query-inspector/component'
import { TimeSeriesChart } from '../../../../domains/observability/time-series-chart/component'
import { ES, GRAYLOG, KAFKA, MONGO, NODE, PG, PROBES, REDIS, WIN, BLACKBOX } from '../../../data/exporters'
import { useInstant, useRange, withRange, type PromQuery, type PromSample, type PromSeries } from '../../../data/prom'
import { ago } from '../../../data/seed'
import { axis, type TimeRange } from '../../../data/telemetry'
import { meterColor } from '../../../palette'

// ---------------------------------------------------------------- formatting

export const pct = (v?: number, d = 0) => (v === undefined || Number.isNaN(v) ? '–' : `${(v * 100).toFixed(d)}%`)
export const bytes = (v?: number) => {
  if (v === undefined) return '–'
  const u = ['B', 'KB', 'MB', 'GB', 'TB']
  let i = 0
  let n = v
  while (n >= 1024 && i < u.length - 1) {
    n /= 1024
    i++
  }
  return `${n.toFixed(n >= 100 ? 0 : 1)} ${u[i]}`
}
export const num = (v?: number) => (v === undefined ? '–' : new Intl.NumberFormat('en-US', { notation: v >= 10_000 ? 'compact' : 'standard', maximumFractionDigits: v >= 100 ? 0 : 1 }).format(v))
export const days = (sec?: number) => (sec === undefined ? '–' : sec >= 86400 ? `${Math.floor(sec / 86400)} d` : `${Math.floor(sec / 3600)} h`)

const of = (samples: PromSample[], instance: string) => samples.filter((x) => x.metric.instance === instance)
const one = (samples: PromSample[], instance: string) => of(samples, instance)[0]?.value
const rangeOf = (series: PromSeries[], key: string, value: string) => series.filter((x) => x.metric[key] === value)

// ---------------------------------------------------------------- building blocks

/** A card with a title, the query inspector and content. */
export function Panel({ title, description, query, range = '1h', source, children, className }: { title: string; description?: string; query?: PromQuery; range?: TimeRange; source?: string; children: ReactNode; className?: string }) {
  return (
    <Card className={className}>
      <Card.Header className="flex flex-row items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <Card.Title>{title}</Card.Title>
          {description && <Card.Description>{description}</Card.Description>}
        </div>
        {query && <QueryInspector query={withRange(query.promql, range)} help={query.help} source={source} label={`Query for ${title}`} />}
      </Card.Header>
      <Card.Content>{children}</Card.Content>
    </Card>
  )
}

/** One number with a meter (for ratios) and the query behind it. */
export function Stat({ label, value, ratio, warn = 0.8, crit = 0.9, hint, query, source }: { label: string; value: string; ratio?: number; warn?: number; crit?: number; hint?: ReactNode; query?: PromQuery; source?: string }) {
  return (
    <Card>
      <Card.Content className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <span className="text-sm text-muted">{label}</span>
          {query && <QueryInspector query={query.promql} help={query.help} source={source} label={`Query for ${label}`} />}
        </div>
        <span className="font-mono text-2xl font-semibold tabular-nums">{value}</span>
        {ratio !== undefined && (
          <Meter aria-label={label} value={Math.min(100, ratio * 100)} size="sm" color={meterColor(ratio * 100, warn * 100, crit * 100)}>
            <Meter.Track>
              <Meter.Fill />
            </Meter.Track>
          </Meter>
        )}
        {hint && <span className="text-xs text-muted">{hint}</span>}
      </Card.Content>
    </Card>
  )
}

function Chart({ title, query, range, series, unit, format, thresholds }: { title: string; query: PromQuery; range: TimeRange; series: { id: string; name: string; data: number[]; slot?: number }[]; unit?: string; format?: (v: number) => string; thresholds?: { value: number; label: string; level?: 'warning' | 'critical' }[] }) {
  return (
    <Card>
      <Card.Content>
        <TimeSeriesChart
          title={title}
          description={query.help}
          labels={axis(range)}
          series={series}
          unit={unit}
          formatValue={format}
          thresholds={thresholds}
          height={200}
          mode={series.length === 1 ? 'area' : 'line'}
          controls={<QueryInspector query={withRange(query.promql, range)} help={query.help} label={`Query for ${title}`} />}
        />
      </Card.Content>
    </Card>
  )
}

const Grid = ({ children, cols = 4 }: { children: ReactNode; cols?: 2 | 3 | 4 }) => <div className={`grid gap-4 sm:grid-cols-2 ${cols === 4 ? 'xl:grid-cols-4' : cols === 3 ? 'xl:grid-cols-3' : ''}`}>{children}</div>
const Stack = ({ children }: { children: ReactNode }) => <div className="flex flex-col gap-4">{children}</div>

function Down({ what }: { what: string }) {
  return (
    <p className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger-soft-foreground" role="status">
      The {what} target is down: Prometheus cannot scrape it, so the panels below show the last data or nothing. Check the service and the exporter on this host.
    </p>
  )
}

function SimpleTable({ label, columns, rows }: { label: string; columns: string[]; rows: ReactNode[][] }) {
  return (
    <Table variant="secondary">
      <Table.ScrollContainer>
        <Table.Content aria-label={label} className="min-w-[480px]">
          <Table.Header>
            {columns.map((c, i) => (
              <Table.Column key={c} isRowHeader={i === 0} className={i > 0 && i === columns.length - 1 ? 'text-end' : undefined}>
                {c}
              </Table.Column>
            ))}
          </Table.Header>
          <Table.Body renderEmptyState={() => <p className="p-6 text-center text-sm text-muted">Nothing here.</p>}>
            {rows.map((r, i) => (
              <Table.Row key={i} id={String(i)}>
                {r.map((c, j) => (
                  <Table.Cell key={j} className={j > 0 && j === r.length - 1 ? 'text-end tabular-nums' : undefined}>
                    {c}
                  </Table.Cell>
                ))}
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  )
}

function Usage({ label, ratio }: { label: string; ratio: number }) {
  return (
    <Meter aria-label={label} value={Math.min(100, ratio * 100)} size="sm" color={meterColor(ratio * 100, 80, 90)}>
      <div className="flex justify-between gap-2 text-sm">
        <span className="truncate font-mono text-[13px]">{label}</span>
        <Meter.Output className="tabular-nums" />
      </div>
      <Meter.Track>
        <Meter.Fill />
      </Meter.Track>
    </Meter>
  )
}

// ---------------------------------------------------------------- System: node_exporter

export function NodePanels({ instance, range }: { instance: string; range: TimeRange }) {
  const cpu = useRange(NODE.cpu, range)
  const mem = useInstant(NODE.mem)
  const load = useInstant(NODE.load)
  const uptime = useInstant(NODE.uptime)
  const clock = useInstant(NODE.clock)
  const fs = useInstant(NODE.fs)
  const failed = useInstant(NODE.failedUnits)
  const net = useRange(NODE.net, range)
  const cpuSeries = rangeOf(cpu.data, 'instance', instance)[0]?.values ?? []
  const offset = one(clock.data, instance)
  const units = of(failed.data, instance)
  return (
    <Stack>
      <Grid>
        <Stat label="CPU" value={pct(cpuSeries.at(-1))} ratio={cpuSeries.at(-1)} query={NODE.cpu} source={cpu.source} />
        <Stat label="Memory" value={pct(one(mem.data, instance))} ratio={one(mem.data, instance)} query={NODE.mem} source={mem.source} />
        <Stat label="Load per core" value={(one(load.data, instance) ?? 0).toFixed(2)} ratio={Math.min(1, (one(load.data, instance) ?? 0) / 1.5)} warn={0.67} crit={0.9} hint="Above 1.00 means work is queuing" query={NODE.load} />
        <Stat label="Up for" value={days(one(uptime.data, instance))} hint={offset !== undefined ? `Clock offset ${(offset * 1000).toFixed(1)} ms${Math.abs(offset) > 0.1 ? ' · out of sync' : ''}` : undefined} query={NODE.uptime} />
      </Grid>
      <div className="grid gap-4 xl:grid-cols-2">
        <Chart title="CPU" query={NODE.cpu} range={range} series={[{ id: 'cpu', name: 'busy', data: cpuSeries.map((v) => v * 100) }]} unit="%" thresholds={[{ value: 85, label: '85%', level: 'warning' }]} />
        <Chart title="Network received" query={NODE.net} range={range} series={[{ id: 'rx', name: 'rx', slot: 2, data: rangeOf(net.data, 'instance', instance)[0]?.values ?? [] }]} format={(v) => `${bytes(v)}/s`} />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Filesystems" description="Used space per mount" query={NODE.fs}>
          <div className="flex flex-col gap-3">
            {of(fs.data, instance).map((f) => (
              <Usage key={f.metric.mountpoint} label={`${f.metric.mountpoint} (${f.metric.device})`} ratio={f.value} />
            ))}
          </div>
        </Panel>
        <Panel title="Failed systemd units" description="node_systemd_unit_state" query={NODE.failedUnits}>
          {units.length ? (
            <ul className="flex flex-col gap-2" aria-label="Failed units">
              {units.map((u) => (
                <li key={u.metric.name} className="flex items-center gap-2 text-sm">
                  <StatusDot status="error" label={null} size="sm" />
                  <span className="font-mono text-[13px]">{u.metric.name}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No failed units.</p>
          )}
        </Panel>
      </div>
    </Stack>
  )
}

// ---------------------------------------------------------------- System: windows_exporter

export function WindowsPanels({ instance, range }: { instance: string; range: TimeRange }) {
  const cpu = useRange(WIN.cpu, range)
  const mem = useInstant(WIN.mem)
  const disk = useInstant(WIN.disk)
  const svc = useInstant(WIN.services)
  const uptime = useInstant(WIN.uptime)
  const cpuSeries = rangeOf(cpu.data, 'instance', instance)[0]?.values ?? []
  const stopped = of(svc.data, instance)
  return (
    <Stack>
      <Grid cols={3}>
        <Stat label="CPU" value={pct(cpuSeries.at(-1))} ratio={cpuSeries.at(-1)} query={WIN.cpu} />
        <Stat label="Memory" value={pct(one(mem.data, instance))} ratio={one(mem.data, instance)} query={WIN.mem} />
        <Stat label="Up for" value={days(one(uptime.data, instance))} hint={(one(uptime.data, instance) ?? 0) > 30 * 86400 ? 'Not rebooted for 30 days: patches may be pending' : undefined} query={WIN.uptime} />
      </Grid>
      <div className="grid gap-4 xl:grid-cols-2">
        <Chart title="CPU" query={WIN.cpu} range={range} series={[{ id: 'cpu', name: 'busy', data: cpuSeries.map((v) => v * 100) }]} unit="%" />
        <Stack>
          <Panel title="Volumes" query={WIN.disk}>
            <div className="flex flex-col gap-3">
              {of(disk.data, instance).map((d) => (
                <Usage key={d.metric.volume} label={d.metric.volume} ratio={d.value} />
              ))}
            </div>
          </Panel>
          <Panel title="Automatic services not running" query={WIN.services}>
            {stopped.length ? (
              <ul className="flex flex-col gap-2" aria-label="Stopped services">
                {stopped.map((u) => (
                  <li key={u.metric.name} className="flex items-center gap-2 text-sm">
                    <StatusDot status="warning" label={null} size="sm" />
                    <span className="font-mono text-[13px]">{u.metric.name}</span>
                    <span className="text-muted">{u.metric.state.replace('_', ' ')}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">All automatic services are running.</p>
            )}
          </Panel>
        </Stack>
      </div>
    </Stack>
  )
}

// ---------------------------------------------------------------- PostgreSQL

export function PostgresPanels({ instance, up, range }: { instance: string; up: boolean; range: TimeRange }) {
  const conn = useInstant(PG.connections)
  const hit = useInstant(PG.cacheHit)
  const tps = useRange(PG.tps, range)
  const lag = useRange(PG.replicationLag, range)
  const act = useInstant(PG.activity)
  const size = useInstant(PG.dbSize)
  const slow = useInstant(PG.slowQueries, range)
  const lagSeries = rangeOf(lag.data, 'instance', instance)[0]
  const states = of(act.data, instance)
  return (
    <Stack>
      {!up && <Down what="postgres_exporter" />}
      <Grid>
        <Stat label="Connections" value={pct(one(conn.data, instance))} ratio={one(conn.data, instance)} hint="of max_connections" query={PG.connections} />
        <Stat label="Cache hit ratio" value={pct(one(hit.data, instance), 1)} hint="Below 99% means reads go to disk" query={PG.cacheHit} />
        <Stat label="Databases" value={String(of(size.data, instance).length)} hint={of(size.data, instance).map((d) => `${d.metric.datname} ${bytes(d.value)}`).join(' · ')} query={PG.dbSize} />
        <Stat label="Replication lag" value={lagSeries ? `${Math.round(lagSeries.values.at(-1) ?? 0)} s` : 'primary'} hint={lagSeries ? 'behind the primary' : 'no lag metric on a primary'} query={PG.replicationLag} />
      </Grid>
      <div className="grid gap-4 xl:grid-cols-2">
        {lagSeries ? (
          <Chart title="Replication lag" query={PG.replicationLag} range={range} series={[{ id: 'lag', name: 'lag', slot: 7, data: lagSeries.values }]} unit="s" thresholds={[{ value: 60, label: '60 s', level: 'warning' }]} />
        ) : (
          <Chart title="Transactions per second" query={PG.tps} range={range} series={[{ id: 'tps', name: 'tps', data: rangeOf(tps.data, 'instance', instance)[0]?.values ?? [] }]} />
        )}
        <Panel title="Backends by state" query={PG.activity}>
          {states.length ? (
            <CategoryBar
              aria-label="Backends by state"
              legend="vertical"
              show="value"
              segments={states.map((x) => ({ id: x.metric.state, label: x.metric.state, value: x.value, tone: x.metric.state === 'idle in transaction' && x.value > 10 ? ('warning' as const) : x.metric.state === 'active' ? ('accent' as const) : ('neutral' as const) }))}
            />
          ) : (
            <p className="text-sm text-muted">No data from this instance.</p>
          )}
        </Panel>
      </div>
      <Panel title="Slowest queries" description="Mean time per call, pg_stat_statements" query={PG.slowQueries} range={range}>
        <SimpleTable
          label="Slowest queries"
          columns={['Query', 'Database', 'Calls', 'Mean']}
          rows={of(slow.data, instance).map((q) => [<span className="line-clamp-2 font-mono text-xs">{q.metric.query}</span>, q.metric.datname, num(Number(q.metric.calls)), `${(q.value * 1000).toFixed(0)} ms`])}
        />
      </Panel>
    </Stack>
  )
}

// ---------------------------------------------------------------- Redis

export function RedisPanels({ instance, range }: { instance: string; range: TimeRange }) {
  const mem = useInstant(REDIS.memory)
  const clients = useInstant(REDIS.clients)
  const keys = useInstant(REDIS.keys)
  const hit = useRange(REDIS.hitRatio, range)
  const ops = useRange(REDIS.ops, range)
  const ev = useRange(REDIS.evictions, range)
  const hits = rangeOf(hit.data, 'instance', instance)[0]?.values ?? []
  return (
    <Stack>
      <Grid>
        <Stat label="Memory" value={pct(one(mem.data, instance))} ratio={one(mem.data, instance)} hint="of maxmemory" query={REDIS.memory} />
        <Stat label="Hit ratio" value={pct(hits.at(-1), 1)} hint="keyspace hits / lookups" query={REDIS.hitRatio} />
        <Stat label="Clients" value={num(one(clients.data, instance))} query={REDIS.clients} />
        <Stat label="Keys" value={num(one(keys.data, instance))} query={REDIS.keys} />
      </Grid>
      <div className="grid gap-4 xl:grid-cols-2">
        <Chart title="Commands per second" query={REDIS.ops} range={range} series={[{ id: 'ops', name: 'ops/s', data: rangeOf(ops.data, 'instance', instance)[0]?.values ?? [] }]} />
        <Chart title="Evicted keys per second" query={REDIS.evictions} range={range} series={[{ id: 'ev', name: 'evictions', slot: 1, data: rangeOf(ev.data, 'instance', instance)[0]?.values ?? [] }]} />
      </div>
    </Stack>
  )
}

// ---------------------------------------------------------------- MongoDB

export function MongoPanels({ instance, range }: { instance: string; range: TimeRange }) {
  const members = useInstant(MONGO.members)
  const lag = useInstant(MONGO.replicationLag)
  const conn = useInstant(MONGO.connections)
  const memory = useInstant(MONGO.memory)
  const ops = useRange(MONGO.opcounters, range)
  const rs = of(members.data, instance)
  return (
    <Stack>
      <Grid cols={3}>
        <Stat label="Connections" value={num(one(conn.data, instance))} query={MONGO.connections} />
        <Stat label="Resident memory" value={bytes(one(memory.data, instance))} query={MONGO.memory} />
        <Stat label="Replica set" value={rs[0]?.metric.rs_nm ?? '–'} hint={`${rs.length} members`} query={MONGO.members} />
      </Grid>
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Replica set members" query={MONGO.members}>
          <SimpleTable
            label="Replica set members"
            columns={['Member', 'State', 'Lag']}
            rows={rs.map((m) => {
              const l = lag.data.find((x) => x.metric.member_idx === m.metric.member_idx)?.value
              return [
                <span className="font-mono text-[13px]">{m.metric.member_idx}</span>,
                <StatusDot status={m.metric.member_state === 'PRIMARY' ? 'info' : m.metric.member_state === 'SECONDARY' ? 'info' : 'warning'} label={m.metric.member_state} size="sm" />,
                l === undefined ? '–' : l > 10_000 ? <span className="text-danger">{(l / 1000).toFixed(0)} s</span> : `${l} ms`,
              ]
            })}
          />
        </Panel>
        <Chart title="Operations per second" query={MONGO.opcounters} range={range} series={rangeOf(ops.data, 'instance', instance).map((x, i) => ({ id: x.metric.legacy_op_type, name: x.metric.legacy_op_type, slot: i, data: x.values }))} />
      </div>
    </Stack>
  )
}

// ---------------------------------------------------------------- Kafka

export function KafkaPanels({ range }: { range: TimeRange }) {
  const brokers = useInstant(KAFKA.brokers)
  const ur = useInstant(KAFKA.underReplicated)
  const lag = useInstant(KAFKA.lag)
  const trend = useRange(KAFKA.lagTrend, range)
  const prod = useRange(KAFKA.produceRate, range)
  const max = Math.max(1, ...lag.data.map((x) => x.value))
  const under = ur.data[0]?.value ?? 0
  return (
    <Stack>
      <Grid cols={3}>
        <Stat label="Brokers" value={num(brokers.data[0]?.value)} query={KAFKA.brokers} />
        <Stat label="Under-replicated partitions" value={num(under)} hint={under ? 'Should be 0: a broker is behind or down' : 'All partitions fully replicated'} query={KAFKA.underReplicated} />
        <Stat label="Consumer groups" value={String(lag.data.length)} query={KAFKA.lag} />
      </Grid>
      <Panel title="Consumer lag" description="Messages behind, per group and topic" query={KAFKA.lag}>
        <ul className="flex flex-col gap-3" aria-label="Consumer lag">
          {[...lag.data]
            .sort((a, b) => b.value - a.value)
            .map((g) => (
              <li key={g.metric.consumergroup}>
                <Meter aria-label={`${g.metric.consumergroup} lag`} value={(g.value / max) * 100} size="sm" color={g.value > 100_000 ? 'danger' : g.value > 10_000 ? 'warning' : 'accent'}>
                  <div className="flex justify-between gap-2 text-sm">
                    <span className="truncate">
                      <span className="font-mono text-[13px]">{g.metric.consumergroup}</span> <span className="text-muted">· {g.metric.topic}</span>
                    </span>
                    <span className="tabular-nums">{num(g.value)}</span>
                  </div>
                  <Meter.Track>
                    <Meter.Fill />
                  </Meter.Track>
                </Meter>
              </li>
            ))}
        </ul>
      </Panel>
      <div className="grid gap-4 xl:grid-cols-2">
        <Chart title="Lag over time" query={KAFKA.lagTrend} range={range} series={trend.data.map((x, i) => ({ id: x.metric.consumergroup, name: x.metric.consumergroup, slot: i, data: x.values }))} format={num} />
        <Chart title="Messages produced per second" query={KAFKA.produceRate} range={range} series={prod.data.map((x, i) => ({ id: x.metric.topic, name: x.metric.topic, slot: i, data: x.values }))} format={num} />
      </div>
    </Stack>
  )
}

// ---------------------------------------------------------------- Elasticsearch

export function ElasticPanels({ range }: { range: TimeRange }) {
  const health = useInstant(ES.health)
  const nodes = useInstant(ES.nodes)
  const shards = useInstant(ES.shards)
  const heap = useInstant(ES.heap)
  const idx = useRange(ES.indexing, range)
  const color = health.data[0]?.metric.color
  const sh = (k: string) => shards.data.find((x) => x.metric.__name__.includes(k))?.value ?? 0
  return (
    <Stack>
      <Grid cols={3}>
        <Panel title="Cluster health" query={ES.health}>
          <StatusDot status={color === 'green' ? 'info' : color === 'yellow' ? 'warning' : 'error'} label={`${health.data[0]?.metric.cluster ?? ''} is ${color ?? 'unknown'}`} />
          <p className="mt-2 text-xs text-muted">{color === 'yellow' ? 'All primaries assigned, some replicas are not.' : color === 'red' ? 'Some primary shards are unassigned.' : ''}</p>
        </Panel>
        <Stat label="Nodes" value={num(nodes.data[0]?.value)} query={ES.nodes} />
        <Panel title="Shards" query={ES.shards}>
          <CategoryBar
            aria-label="Shards by state"
            show="value"
            size="sm"
            segments={[
              { id: 'active', label: 'Active', value: sh('active'), tone: 'accent' },
              { id: 'relocating', label: 'Relocating', value: sh('relocating'), tone: 'neutral' },
              { id: 'initializing', label: 'Initializing', value: sh('initializing'), tone: 'warning' },
              { id: 'unassigned', label: 'Unassigned', value: sh('unassigned'), tone: 'danger' },
            ]}
          />
        </Panel>
      </Grid>
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="JVM heap per node" query={ES.heap}>
          <div className="flex flex-col gap-3">
            {heap.data.map((n) => (
              <Usage key={n.metric.name} label={n.metric.name} ratio={n.value} />
            ))}
          </div>
        </Panel>
        <Chart title="Documents indexed per second" query={ES.indexing} range={range} series={[{ id: 'idx', name: 'docs/s', data: idx.data[0]?.values ?? [] }]} format={num} />
      </div>
    </Stack>
  )
}

// ---------------------------------------------------------------- Graylog (the Graylog server itself)

export function GraylogPanels({ instance, range }: { instance: string; range: TimeRange }) {
  const inR = useRange(GRAYLOG.inputRate, range)
  const outR = useRange(GRAYLOG.outputRate, range)
  const journal = useInstant(GRAYLOG.journal)
  const unc = useRange(GRAYLOG.uncommitted, range)
  const j = one(journal.data, instance)
  return (
    <Stack>
      <Grid cols={3}>
        <Stat label="Journal" value={pct(j)} ratio={j} warn={0.5} crit={0.8} hint={(j ?? 0) > 0.5 ? 'Output is falling behind the inputs' : 'Keeping up'} query={GRAYLOG.journal} />
        <Stat label="In" value={`${num(rangeOf(inR.data, 'instance', instance)[0]?.values.at(-1))}/s`} query={GRAYLOG.inputRate} />
        <Stat label="Out" value={`${num(rangeOf(outR.data, 'instance', instance)[0]?.values.at(-1))}/s`} query={GRAYLOG.outputRate} />
      </Grid>
      <div className="grid gap-4 xl:grid-cols-2">
        <Chart
          title="Throughput"
          query={GRAYLOG.inputRate}
          range={range}
          series={[
            { id: 'in', name: 'in', slot: 0, data: rangeOf(inR.data, 'instance', instance)[0]?.values ?? [] },
            { id: 'out', name: 'out', slot: 2, data: rangeOf(outR.data, 'instance', instance)[0]?.values ?? [] },
          ]}
          format={num}
        />
        <Chart title="Uncommitted journal entries" query={GRAYLOG.uncommitted} range={range} series={[{ id: 'unc', name: 'entries', slot: 1, data: rangeOf(unc.data, 'instance', instance)[0]?.values ?? [] }]} format={num} />
      </div>
    </Stack>
  )
}

// ---------------------------------------------------------------- Checks pointing at this host (blackbox)

export function HostChecks({ host }: { host: string }) {
  const ok = useInstant(BLACKBOX.success)
  const dur = useRange(BLACKBOX.duration, '1h')
  const list = PROBES.filter((p) => p.host === host)
  return (
    <Panel title="Checks" description="blackbox_exporter probes that point at this host" query={BLACKBOX.success}>
      <SimpleTable
        label="Checks"
        columns={['Target', 'Probe', 'Status', 'Latency']}
        rows={list.map((p) => {
          const up = ok.data.find((x) => x.metric.instance === p.instance)?.value === 1
          const d = dur.data.find((x) => x.metric.instance === p.instance)?.values.at(-1)
          return [<span className="font-mono text-[13px]">{p.instance}</span>, p.job.replace('blackbox-', ''), <StatusDot status={up ? 'info' : 'error'} label={up ? 'up' : 'down'} size="sm" />, d ? `${(d * 1000).toFixed(0)} ms` : '–']
        })}
      />
    </Panel>
  )
}

// ---------------------------------------------------------------- Logs of this host, from Graylog

const GRAYLOG_LINES = (host: string, problem: string[]): LogEntry[] =>
  [
    ['INFO', 'sshd', 'Accepted publickey for deploy from 10.0.9.4 port 51122'],
    ['INFO', 'systemd', 'Started Daily apt download activities.'],
    ...(problem.length ? problem.map((p) => ['ERROR', 'monitor', p]) : [['INFO', 'chronyd', 'Selected source 162.159.200.1 (time.cloudflare.com)']]),
    ['WARN', 'kernel', 'TCP: request_sock_TCP: Possible SYN flooding on port 443. Sending cookies.'],
    ['INFO', 'cron', '(root) CMD (/usr/local/bin/backup.sh)'],
  ].map(([level, service, message], i) => ({ id: `${host}-${i}`, time: ago(30 - i * 6), level: level as LogEntry['level'], service, message }))

export function HostLogs({ host, problems }: { host: string; problems: string[] }) {
  const query = `source:${host} AND level:<=4`
  return (
    <Panel title="Logs" description="From Graylog, the last 30 minutes">
      <div className="mb-3 flex items-center justify-between gap-2 text-xs text-muted">
        <span>
          Graylog query <span className="font-mono text-foreground">{query}</span>
        </span>
        <QueryInspector query={`GET /api/search/universal/relative?query=${encodeURIComponent(query)}&range=1800&limit=50`} language="http" help="Graylog REST search; the app calls it through the same proxy as Prometheus." label="Graylog request" />
      </div>
      <LogViewer lines={GRAYLOG_LINES(host, problems)} aria-label={`Logs of ${host}`} maxHeight={320} />
    </Panel>
  )
}
