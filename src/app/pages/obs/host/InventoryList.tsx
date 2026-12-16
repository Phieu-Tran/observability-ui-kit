// The List view of the Hosts page: one row per host, with every service on it (logos) and every project it serves
// (chips). Projects, services, env, site, cluster and status are tags on the host, filtered like Datadog / Checkmk
// labels (OR inside a facet, AND across facets) and grouped by one or two of them; a host in several groups shows in
// each. Built only from kit pieces.
import { useState } from 'react'
import { Button, Chip, Label, Link, ListBox, Popover, SearchField, Select } from '@heroui/react'
import { ChevronDown, Xmark } from '@gravity-ui/icons'
import { DataTable, type DataTableColumn } from '../../../../blocks/data-table/component'
import { CategoryBar, type CategoryTone } from '../../../../composites/category-bar/component'
import { HoverCard, HoverCardBody } from '../../../../composites/hover-card/component'
import { KpiGroup, type KpiTone } from '../../../../composites/kpi-group/component'
import { StatusDot, type StatusKind } from '../../../../composites/status-dot/component'
import { HEALTH_LABEL, HEALTH_ORDER, worstHealth, type HealthStatus } from '../../../../domains/observability/honeycomb/component'
import { ServiceLogo } from '../../../../domains/observability/service-logo/component'
import type { InventoryHost } from '../../../data/inventory'
import { PAL } from '../../../palette'

type Facet = 'project' | 'service' | 'env' | 'site' | 'cluster' | 'status'
const FACETS: { id: Facet; label: string }[] = [
  { id: 'project', label: 'Project' },
  { id: 'service', label: 'Service' },
  { id: 'env', label: 'Env' },
  { id: 'site', label: 'Site' },
  { id: 'cluster', label: 'Cluster' },
  { id: 'status', label: 'Status' },
]
const NONE = 'none'
const DOT: Record<HealthStatus, StatusKind> = { critical: 'error', warning: 'warning', ok: PAL.okDot, maintenance: PAL.calmDot, unknown: PAL.calmDot }
const TONE = (s: HealthStatus) => (s === 'critical' ? 'danger' : s === 'warning' ? 'warning' : s === 'ok' ? PAL.okSegment : PAL.calmSegment) as CategoryTone
const isProblem = (s: HealthStatus) => s === 'critical' || s === 'warning' || s === 'unknown'
const uniq = <T,>(l: T[]) => [...new Set(l)]

/** A host's values for a facet: several projects and services, one env, site, cluster and status. */
function valuesOf(h: InventoryHost, f: Facet): string[] {
  switch (f) {
    case 'project':
      return h.projects
    case 'service':
      return uniq(h.services.map((s) => s.job))
    case 'env':
      return [h.env]
    case 'site':
      return [h.site]
    case 'cluster':
      return [h.cluster]
    case 'status':
      return [h.status]
  }
}
const valueLabel = (f: Facet, v: string) => (f === 'status' ? HEALTH_LABEL[v as HealthStatus] : v)

type Row =
  | { kind: 'group'; id: string; facet: Facet; value: string; hosts: InventoryHost[]; status: HealthStatus; problems: number; children: Row[] }
  | { kind: 'host'; id: string; host: InventoryHost; ctx: Partial<Record<Facet, string>>; children?: undefined }

/** Group rows for one or two facets; a host with several values (projects, services) sits under each of them. */
function buildRows(hosts: InventoryHost[], levels: Facet[], path = '', ctx: Partial<Record<Facet, string>> = {}): Row[] {
  if (!levels.length) return hosts.map((h) => ({ kind: 'host', id: `${path}${h.id}`, host: h, ctx }))
  const [f, ...rest] = levels
  const by = new Map<string, InventoryHost[]>()
  hosts.forEach((h) => valuesOf(h, f).forEach((v) => by.set(v, [...(by.get(v) ?? []), h])))
  return [...by]
    .map(([value, hs]) => {
      const status = worstHealth(hs.map((h) => h.status))
      const id = `${path}${f}:${value}/`
      return { kind: 'group' as const, id, facet: f, value, hosts: hs, status, problems: hs.filter((h) => isProblem(h.status)).length, children: buildRows(hs, rest, id, { ...ctx, [f]: value }) }
    })
    .sort((a, b) => HEALTH_ORDER.indexOf(a.status) - HEALTH_ORDER.indexOf(b.status) || b.problems - a.problems || a.value.localeCompare(b.value))
}

/** Every group row id, so a small inventory opens all the way down. */
const groupIds = (rows: Row[]): string[] => rows.flatMap((r) => (r.kind === 'group' ? [r.id, ...groupIds(r.children)] : []))

function Logos({ host }: { host: InventoryHost }) {
  const jobs = uniq(host.services.map((s) => s.job))
  const shown = jobs.slice(0, 5)
  return (
    <span className="flex items-center gap-1" aria-label={`Services: ${jobs.join(', ') || 'none'}`}>
      {shown.map((j) => {
        const down = host.services.some((s) => s.job === j && !s.up)
        return (
          <span key={j} title={`${j}${down ? ' · down' : ''}`} className={`relative rounded-lg ${down ? 'ring-2 ring-danger' : ''}`}>
            <ServiceLogo name={j} size="sm" tile />
          </span>
        )
      })}
      {jobs.length > shown.length && <span className="text-xs text-muted tabular-nums">+{jobs.length - shown.length}</span>}
      {!jobs.length && <span className="text-xs text-muted">no exporter</span>}
    </span>
  )
}

function Projects({ host, current }: { host: InventoryHost; current?: string }) {
  const list = current ? [current, ...host.projects.filter((p) => p !== current)] : host.projects
  return (
    <span className="flex items-center gap-1">
      {list.slice(0, 2).map((p) => (
        <Chip key={p} size="sm" variant="soft" color={p === current ? 'accent' : 'default'}>
          {p}
        </Chip>
      ))}
      {list.length > 2 && <span className="text-xs text-muted tabular-nums">+{list.length - 2}</span>}
    </span>
  )
}

const load = (v: number): KpiTone => (v >= 90 ? 'danger' : v >= 80 ? 'warning' : 'default')

/** The host name, with its card on hover or focus: status, load, services and the first problem, without leaving the list. */
function HostPeek({ host, onOpen }: { host: InventoryHost; onOpen: (id: string) => void }) {
  return (
    <HoverCard
      aria-label={`${host.id} summary`}
      placement="end"
      content={
        <HoverCardBody
          title={<span className="font-mono text-sm">{host.id}</span>}
          subtitle={`${host.ip} · ${host.os}`}
          status={<StatusDot status={DOT[host.status]} label={HEALTH_LABEL[host.status]} size="sm" pulse={false} />}
          footer={
            <>
              <Button size="sm" variant="secondary" onPress={() => onOpen(host.id)}>
                Open host
              </Button>
              <span className="ms-auto text-xs text-muted">{host.site}</span>
            </>
          }
        >
          <KpiGroup
            aria-label={`${host.id} load`}
            size="sm"
            variant="secondary"
            animate={false}
            columns={3}
            items={[
              { id: 'cpu', label: 'CPU', value: host.cpu / 100, format: { style: 'percent' }, tone: load(host.cpu) },
              { id: 'mem', label: 'Memory', value: host.mem / 100, format: { style: 'percent' }, tone: load(host.mem) },
              { id: 'disk', label: 'Disk', value: host.disk / 100, format: { style: 'percent' }, tone: load(host.disk) },
            ]}
          />
          <Logos host={host} />
          {host.note && <p className={`text-sm ${host.status === 'critical' ? 'text-danger' : 'text-warning'}`}>{host.note}</p>}
        </HoverCardBody>
      }
    >
      <Link onPress={() => onOpen(host.id)} className="font-mono text-[13px] text-foreground no-underline hover:underline">
        {host.id}
      </Link>
    </HoverCard>
  )
}

const pct = (v: number) => <span className={`tabular-nums ${v >= 90 ? 'font-medium text-danger' : v >= 80 ? 'text-warning' : ''}`}>{v}%</span>

/** One facet as a button: a searchable, multi-select list of its values with how many hosts have each. */
function FacetButton({ facet, label, values, selected, onChange }: { facet: Facet; label: string; values: { id: string; count: number }[]; selected: string[]; onChange: (v: string[]) => void }) {
  const [q, setQ] = useState('')
  const shown = values.filter((v) => !q.trim() || valueLabel(facet, v.id).toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <Popover>
      <Button size="sm" variant={selected.length ? 'secondary' : 'tertiary'} aria-label={`${label}${selected.length ? `, ${selected.length} selected` : ''}`}>
        {label}
        {selected.length > 0 && <span className="tabular-nums">· {selected.length}</span>}
        <ChevronDown />
      </Button>
      <Popover.Content placement="bottom start" className="w-72 max-w-[calc(100vw-2rem)]">
        <Popover.Dialog aria-label={label} className="flex flex-col gap-2 p-3">
          {values.length > 6 && (
            <SearchField aria-label={`Find a ${label.toLowerCase()}`} value={q} onChange={setQ} autoFocus>
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input placeholder={`Find a ${label.toLowerCase()}`} />
                <SearchField.ClearButton />
              </SearchField.Group>
            </SearchField>
          )}
          <div className="-mx-1 max-h-[min(18rem,45vh)] overflow-y-auto overscroll-contain px-1">
            <ListBox aria-label={label} selectionMode="multiple" selectedKeys={selected} onSelectionChange={(k) => onChange(k === 'all' ? values.map((v) => v.id) : [...k].map(String))} className="w-full p-0">
              {shown.map((v) => (
                <ListBox.Item key={v.id} id={v.id} textValue={valueLabel(facet, v.id)}>
                  <span className="flex w-full items-center gap-2">
                    {facet === 'service' && <ServiceLogo name={v.id} size="sm" />}
                    {facet === 'status' && <StatusDot status={DOT[v.id as HealthStatus]} label={null} size="sm" pulse={false} />}
                    <span className="truncate">{valueLabel(facet, v.id)}</span>
                    <span className="ms-auto text-xs text-muted tabular-nums">{v.count}</span>
                  </span>
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              ))}
            </ListBox>
          </div>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  )
}

/** Every host as one table, filtered by tags and grouped by one or two of them. The page passes hosts already searched. */
export function InventoryList({ hosts, params, set, onOpen }: { hosts: InventoryHost[]; params: URLSearchParams; set: (p: Record<string, string | null>) => void; onOpen: (id: string) => void }) {
  const g1 = (params.get('g1') ?? 'project') as Facet | typeof NONE
  const g2 = (params.get('g2') ?? NONE) as Facet | typeof NONE
  const levels = [g1, g2].filter((g): g is Facet => g !== NONE && FACETS.some((f) => f.id === g)).filter((g, i, a) => a.indexOf(g) === i)
  const sel = Object.fromEntries(FACETS.map((f) => [f.id, params.get(f.id)?.split(',').filter(Boolean) ?? []])) as Record<Facet, string[]>
  const base = hosts
  const passes = (h: InventoryHost, skip?: Facet) => FACETS.every((f) => f.id === skip || !sel[f.id].length || valuesOf(h, f.id).some((v) => sel[f.id].includes(v)))
  const shown = base.filter((h) => passes(h))
  // Each facet counts the hosts that pass every other facet, so its numbers say what picking a value would leave.
  const facetValues = (f: Facet) => {
    const counts = new Map<string, number>()
    base.filter((h) => passes(h, f)).forEach((h) => valuesOf(h, f).forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1)))
    return [...counts].map(([id, count]) => ({ id, count })).sort((a, b) => (f === 'status' ? HEALTH_ORDER.indexOf(a.id as HealthStatus) - HEALTH_ORDER.indexOf(b.id as HealthStatus) : b.count - a.count))
  }
  const rows = buildRows(shown, levels)
  const active = FACETS.flatMap((f) => sel[f.id].map((v) => ({ facet: f, value: v })))
  const toggle = (f: Facet, v: string) => set({ [f]: (sel[f].includes(v) ? sel[f].filter((x) => x !== v) : [...sel[f], v]).join(',') || null })

  const columns: DataTableColumn<Row>[] = [
    {
      id: 'host',
      header: 'Host',
      isRowHeader: true,
      width: 320,
      sortValue: (r) => (r.kind === 'group' ? HEALTH_ORDER.indexOf(r.status) * 1e6 - r.problems : r.host.id),
      cell: (r) =>
        r.kind === 'group' ? (
          <span className="flex items-center gap-2 whitespace-nowrap">
            <StatusDot status={DOT[r.status]} label={null} size="sm" pulse={false} />
            {r.facet === 'service' && <ServiceLogo name={r.value} size="sm" />}
            <span className="font-medium">{valueLabel(r.facet, r.value)}</span>
            <span className="text-xs text-muted">{FACETS.find((f) => f.id === r.facet)!.label.toLowerCase()}</span>
            <span className={`text-xs tabular-nums ${r.problems ? 'font-medium text-danger' : 'text-muted'}`}>{r.problems ? `${r.problems}/${r.hosts.length}` : r.hosts.length}</span>
          </span>
        ) : (
          <span className="flex items-center gap-2 whitespace-nowrap">
            <StatusDot status={DOT[r.host.status]} label={null} size="sm" pulse={false} />
            <HostPeek host={r.host} onOpen={onOpen} />
            <span className="text-xs text-muted tabular-nums">{r.host.ip}</span>
          </span>
        ),
    },
    { id: 'services', header: 'Services', width: 200, cell: (r) => (r.kind === 'host' ? <Logos host={r.host} /> : null) },
    { id: 'projects', header: 'Projects', width: 220, cell: (r) => (r.kind === 'host' ? <Projects host={r.host} current={r.ctx.project} /> : null) },
    { id: 'env', header: 'Env', width: 80, sortValue: (r) => (r.kind === 'host' ? r.host.env : ''), cell: (r) => (r.kind === 'host' ? r.host.env : null) },
    { id: 'cluster', header: 'Cluster', width: 150, sortValue: (r) => (r.kind === 'host' ? r.host.cluster : ''), cell: (r) => (r.kind === 'host' ? <span className="whitespace-nowrap">{r.host.cluster}</span> : null) },
    { id: 'site', header: 'Site', width: 190, defaultHidden: true, cell: (r) => (r.kind === 'host' ? <span className="whitespace-nowrap">{r.host.site}</span> : null) },
    { id: 'cpu', header: 'CPU', align: 'end', width: 70, sortValue: (r) => (r.kind === 'host' ? r.host.cpu : 0), cell: (r) => (r.kind === 'host' ? pct(r.host.cpu) : null) },
    { id: 'mem', header: 'Memory', align: 'end', width: 80, sortValue: (r) => (r.kind === 'host' ? r.host.mem : 0), cell: (r) => (r.kind === 'host' ? pct(r.host.mem) : null) },
    { id: 'disk', header: 'Disk', align: 'end', width: 70, sortValue: (r) => (r.kind === 'host' ? r.host.disk : 0), cell: (r) => (r.kind === 'host' ? pct(r.host.disk) : null) },
  ]

  const groupSelect = (id: string, label: string, value: string, onChange: (v: string) => void) => (
    <Select aria-label={label} className="w-40" value={value} onChange={(k) => onChange(String(k))}>
      <Label className="sr-only">{label}</Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {[{ id: NONE, label: id === 'g1' ? 'No groups' : 'Nothing more' }, ...FACETS].map((f) => (
            <ListBox.Item key={f.id} id={f.id} textValue={f.label}>
              {f.label}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  )

  const statusBar = (
    <CategoryBar
      aria-label="Hosts by status"
      show="value"
      size="sm"
      legend={false}
      segments={HEALTH_ORDER.map((s) => ({ id: s, label: HEALTH_LABEL[s], value: shown.filter((h) => h.status === s).length, tone: TONE(s) })).filter((s) => s.value > 0)}
    />
  )

  return (
    <div className="flex flex-col gap-3">
      {/* Facets: OR inside one facet, AND across facets (Datadog tags, Checkmk labels). */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filters">
        {FACETS.map((f) => (
          <FacetButton key={f.id} facet={f.id} label={f.label} values={facetValues(f.id)} selected={sel[f.id]} onChange={(v) => set({ [f.id]: v.join(',') || null })} />
        ))}
        {active.length > 0 && <span className="mx-1 h-5 w-px bg-separator" aria-hidden />}
        {active.map((a) => (
          <Button key={`${a.facet.id}:${a.value}`} size="sm" variant="tertiary" aria-label={`Remove ${a.facet.label} ${valueLabel(a.facet.id, a.value)}`} onPress={() => toggle(a.facet.id, a.value)}>
            {a.facet.id === 'service' && <ServiceLogo name={a.value} size="sm" />}
            <span className="text-muted">{a.facet.id}:</span>
            {valueLabel(a.facet.id, a.value)}
            <Xmark />
          </Button>
        ))}
        {active.length > 0 && (
          <Button size="sm" variant="ghost" onPress={() => set(Object.fromEntries(FACETS.map((f) => [f.id, null])))}>
            Clear filters
          </Button>
        )}
        <span className="ms-auto text-sm text-muted tabular-nums">
          {shown.length.toLocaleString()} of {hosts.length.toLocaleString()} hosts
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
          <span className="flex flex-wrap items-center gap-2 whitespace-nowrap text-sm text-muted">
            Group by
            {groupSelect('g1', 'Group by', g1, (v) => set({ g1: v === 'project' ? null : v }))}
            {g1 !== NONE && (
              <>
                then
                {groupSelect('g2', 'Then by', g2, (v) => set({ g2: v === NONE ? null : v }))}
              </>
            )}
          </span>
      </div>
      {statusBar}
        <DataTable
          aria-label="Hosts"
          columns={columns}
          rows={rows}
          getRowId={(r) => r.id}
          getRowLabel={(r) => (r.kind === 'host' ? r.host.id : r.value)}
          getSubRows={(r) => r.children}
          defaultExpanded={shown.length <= 300 ? groupIds(rows) : rows.slice(0, 3).map((r) => r.id)}
          key={`${levels.join()}:${hosts.length}`}
          onRowAction={(r) => (r.kind === 'host' ? onOpen(r.host.id) : undefined)}
          virtualized={{ height: 620 }}
          minWidth={1180}
          defaultDensity="compact"
          columnMenu
          emptyState={<p className="py-6 text-center text-sm text-muted">No host matches these filters.</p>}
        />
    </div>
  )
}
