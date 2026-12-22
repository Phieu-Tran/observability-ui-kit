import { useMemo, useState } from 'react'
import { Button, Chip, Link, Switch } from '@heroui/react'
import { FileText, Funnel, PersonMagnifier } from '@gravity-ui/icons'
import { DataTable, type DataTableColumn } from '../../../blocks/data-table/component'
import { EntityDrawer } from '../../../blocks/entity-drawer/component'
import { BarChart } from '../../../composites/bar-chart/component'
import { DescriptionList } from '../../../composites/description-list/component'
import { GeoMap, type GeoMarker } from '../../../composites/geo-map/component'
import { KpiGroup } from '../../../composites/kpi-group/component'
import { countBy, TopList } from '../../../composites/top-list/component'
import { Widget } from '../../../composites/widget/component'
import { bucketsOf } from '../../data/access'
import { accessLines, COUNTRIES, LINES, type AccessLine } from '../../data/httpAccess'
import type { TimeRange } from '../../data/telemetry'
import { FilterChip } from '../audit/bits'
import { stamp } from '../audit/util'

const CLASSES = [
  { id: '2xx', color: 'var(--accent)' },
  { id: '3xx', color: 'var(--muted)' },
  { id: '4xx', color: 'var(--warning)' },
  { id: '5xx', color: 'var(--danger)' },
]
const classOf = (l: AccessLine) => `${Math.floor(l.status / 100)}xx`
const statusColor = (s: number) => (s >= 500 ? 'danger' : s >= 400 ? 'warning' : 'default')
const bytes = (n: number) => (n < 1000 ? `${n} B` : n < 1e6 ? `${(n / 1e3).toFixed(1)} kB` : n < 1e9 ? `${(n / 1e6).toFixed(1)} MB` : `${(n / 1e9).toFixed(1)} GB`)
const ms = (n: number) => (n < 1000 ? `${Math.round(n)} ms` : `${(n / 1000).toFixed(1)} s`)

// The fields a value can be picked from; each narrows every panel but its own.
const FIELDS = { path: (l: AccessLine) => l.path, ip: (l) => l.ip, status: (l) => String(l.status), agent: (l) => l.agent, referrer: (l) => l.referrer, country: (l) => l.country, class: classOf } satisfies Record<string, (l: AccessLine) => string | undefined>
type Field = keyof typeof FIELDS
const FIELD_NAME: Record<Field, string> = { path: 'Path', ip: 'IP', status: 'Status', agent: 'Client', referrer: 'Referrer', country: 'Country', class: 'Status' }

/** HTTP access log (Nginx, Apache, an ingress) as traffic: errors and latency first, then the values behind them. */
export function LogsAccess({ range, query, service }: { range: TimeRange; query: string; service: string }) {
  const [picked, setPicked] = useState<Partial<Record<Field, string>>>({})
  const [hideBots, setHideBots] = useState(true)
  const [hideAssets, setHideAssets] = useState(true)
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState<AccessLine | null>(null)
  const toggle = (f: Field, v: string) => {
    setPicked((p) => ({ ...p, [f]: p[f] === v ? undefined : v }))
    setPage(1)
  }

  const all = useMemo(() => accessLines(range), [range])
  const buckets = useMemo(() => bucketsOf(range), [range])
  const q = query.trim().toLowerCase()
  const base = all.filter((l) => (service === 'all' || l.service === service) && (!hideBots || !l.bot) && (!hideAssets || !l.asset) && (!q || `${l.method} ${l.path} ${l.status} ${l.ip} ${l.agent} ${l.service} ${l.country}`.toLowerCase().includes(q)))
  const active = Object.entries(picked).filter((x): x is [Field, string] => Boolean(x[1]))
  const pass = (l: AccessLine, except?: Field) => active.every(([f, v]) => f === except || FIELDS[f](l) === v)
  const rows = base.filter((l) => pass(l))
  const top = (f: Field) => countBy(base.filter((l) => pass(l, f)), FIELDS[f])

  const share = (min: number, max: number) => (rows.length ? rows.filter((l) => l.status >= min && l.status < max).length / rows.length : null)
  const e5 = share(500, 600)
  const e4 = share(400, 500)
  const times = rows.map((l) => l.ms).sort((a, b) => a - b)
  const p95 = times.length ? times[Math.min(times.length - 1, Math.floor(times.length * 0.95))] : null

  const series = CLASSES.map((c) => {
    const data = buckets.labels.map(() => 0)
    for (const l of rows) {
      const i = buckets.indexOf(l.time)
      if (i >= 0 && classOf(l) === c.id) data[i]++
    }
    return { id: c.id, name: c.id, data, color: c.color }
  })
  const markers: GeoMarker[] = top('country').map(({ id, value }) => {
    const bad = base.filter((l) => pass(l, 'country') && l.country === id && l.status >= 400).length
    return { id, label: id, ...COUNTRIES[id], size: value > 150 ? 'lg' : value > 50 ? 'md' : 'sm', tone: bad / value > 0.5 ? 'warning' : 'accent', status: `${value} requests, ${bad} with an error` }
  })

  const columns: DataTableColumn<AccessLine>[] = [
    { id: 'time', header: 'Time', width: 150, sortValue: (l) => l.time.getTime(), csvValue: (l) => l.time.toISOString(), cell: (l) => <span className="font-mono text-xs whitespace-nowrap tabular-nums">{stamp(l.time)}</span> },
    { id: 'request', header: 'Request', isRowHeader: true, sortValue: (l) => l.path, csvValue: (l) => `${l.method} ${l.path}`, cell: (l) => <span className="font-mono text-xs"><span className="text-muted">{l.method}</span> {l.path}</span> },
    { id: 'status', header: 'Status', sortValue: (l) => l.status, cell: (l) => <Chip size="sm" variant="soft" color={statusColor(l.status)} className="tabular-nums">{l.status}</Chip> },
    { id: 'ms', header: 'Time taken', align: 'end', sortValue: (l) => l.ms, cell: (l) => <span className={`text-sm tabular-nums ${l.ms > 5000 ? 'text-danger' : ''}`}>{ms(l.ms)}</span> },
    { id: 'bytes', header: 'Size', align: 'end', sortValue: (l) => l.bytes, cell: (l) => <span className="text-sm tabular-nums">{bytes(l.bytes)}</span> },
    { id: 'ip', header: 'IP', sortValue: (l) => l.ip, cell: (l) => <span className="flex flex-col"><span className="font-mono text-xs">{l.ip}</span><span className="text-xs text-muted">{l.country}</span></span> },
    { id: 'agent', header: 'Client', sortValue: (l) => l.agent, cell: (l) => <span className="text-sm">{l.agent}</span> },
    { id: 'service', header: 'Service', sortValue: (l) => l.service, cell: (l) => <span className="text-sm">{l.service}</span> },
  ]

  const list = (f: Field, title: string, mono = false) => (
    <Widget title={title}>
      <TopList aria-label={title} items={top(f)} mono={mono} selectedId={picked[f] ?? null} onSelect={(v) => toggle(f, v)} emptyText="Nothing in these requests." />
    </Widget>
  )
  const sw = (label: string, on: boolean, set: (v: boolean) => void) => (
    <Switch
      size="sm"
      isSelected={on}
      onChange={(v) => {
        set(v)
        setPage(1)
      }}
    >
      <Switch.Content>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        {label}
      </Switch.Content>
    </Switch>
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <p className="text-sm text-muted">Numbers come from a sample of {LINES.toLocaleString('en-US')} requests in this range.</p>
        <span className="ms-auto flex flex-wrap items-center gap-5">
          {sw('Hide bots', hideBots, setHideBots)}
          {sw('Hide static files', hideAssets, setHideAssets)}
        </span>
      </div>
      {active.length > 0 && (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Active filters">
          {active.map(([f, v]) => (
            <FilterChip key={f} label={`${FIELD_NAME[f]}: ${v}`} onClear={() => toggle(f, v)}>
              <span className="text-muted">{FIELD_NAME[f]}</span> {v}
            </FilterChip>
          ))}
          <Button size="sm" variant="ghost" onPress={() => setPicked({})}>
            Clear all
          </Button>
        </div>
      )}
      <KpiGroup
        aria-label="Access log summary"
        variant="secondary"
        items={[
          { id: 'n', label: 'Requests in the sample', value: rows.length },
          { id: '5xx', label: 'Server errors (5xx)', value: e5, format: { style: 'percent', maximumFractionDigits: 1 }, tone: e5 !== null && e5 >= 0.01 ? 'danger' : 'default' },
          { id: '4xx', label: 'Client errors (4xx)', value: e4, format: { style: 'percent', maximumFractionDigits: 1 }, tone: e4 !== null && e4 >= 0.1 ? 'warning' : 'default' },
          { id: 'p95', label: 'p95 time taken', value: p95 === null ? null : ms(p95) },
          { id: 'ip', label: 'Different IPs', value: new Set(rows.map((l) => l.ip)).size },
          { id: 'bytes', label: 'Sent', value: bytes(rows.reduce((a, l) => a + l.bytes, 0)) },
        ]}
      />
      <Widget title="Requests by status" description="Press part of a bar to keep only that status.">
        <BarChart aria-label="Requests by status" stacked height={160} categories={buckets.labels} series={series} onSelect={(_, __, id) => toggle('class', id)} />
      </Widget>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list('path', 'Top paths', true)}
        {list('status', 'Status codes', true)}
        {list('ip', 'Top IPs', true)}
        {list('agent', 'Clients')}
        {list('referrer', 'Referrers')}
        <Widget title="Countries" flush>
          <GeoMap aria-label="Requests by country" markers={markers} selectedId={picked.country ?? null} onMarkerPress={(m) => toggle('country', m.id)} showLabels="selected" className="p-2" />
        </Widget>
      </div>
      <DataTable
        aria-label="Requests"
        columns={columns}
        rows={rows}
        getRowId={(l) => l.id}
        getRowLabel={(l) => `${l.method} ${l.path} ${l.status}`}
        defaultSort={{ column: 'time', direction: 'descending' }}
        pageSize={15}
        page={page}
        onPageChange={setPage}
        minWidth={960}
        exportCsv={{ filename: 'access-log.csv' }}
        onRowAction={setOpen}
        emptyState={<p className="p-8 text-center text-sm text-muted">No requests match these filters.</p>}
      />
      <EntityDrawer
        isOpen={Boolean(open)}
        onOpenChange={(o) => !o && setOpen(null)}
        kind="Request"
        icon={<FileText />}
        title={open ? `${open.method} ${open.path}` : ''}
        subtitle={open && stamp(open.time)}
        status={open && <Chip size="sm" variant="soft" color={statusColor(open.status)}>{open.status}</Chip>}
        actions={
          open && (
            <>
              <Button
                size="sm"
                variant="secondary"
                onPress={() => {
                  setPicked({ ip: open.ip })
                  setPage(1)
                  setOpen(null)
                }}
              >
                <Funnel />
                Only this IP
              </Button>
              <Link href={`/audit?tab=signins&q=${open.ip}&range=${range === '7d' || range === '14d' ? range : '24h'}`} className="inline-flex items-center gap-1.5 text-sm">
                <PersonMagnifier className="size-4" aria-hidden />
                Sign-ins from this IP
              </Link>
            </>
          )
        }
      >
        {open && (
          <DescriptionList
            columns={2}
            size="sm"
            layout="vertical"
            items={[
              { label: 'Service', value: open.service },
              { label: 'Time taken', value: ms(open.ms) },
              { label: 'Size', value: bytes(open.bytes) },
              { label: 'IP', value: <span className="font-mono text-xs">{open.ip}</span> },
              { label: 'Country', value: open.country },
              { label: 'Client', value: `${open.agent}${open.bot ? ' (bot)' : ''}` },
              { label: 'Referrer', value: open.referrer ?? 'None' },
            ]}
          />
        )}
      </EntityDrawer>
    </div>
  )
}
