// Draft page, not part of the kit: the host at the centre. Projects, services, env, site and cluster are tags on the
// host (many per host), filtered like Datadog / Checkmk labels (OR inside a facet, AND across facets) and grouped by any
// one or two of them; a host in several groups shows in each. Built only from kit pieces.
import { useMemo, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button, Card, Chip, Label, ListBox, Popover, SearchField, Select, Switch, ToggleButton, ToggleButtonGroup } from '@heroui/react'
import { ChartLine, ChevronDown, LayoutCells, ListUl, Xmark } from '@gravity-ui/icons'
import { DataTable, type DataTableColumn } from '../../../blocks/data-table/component'
import { EntityDrawer } from '../../../blocks/entity-drawer/component'
import { PageHeader } from '../../../blocks/page-header/component'
import { CategoryBar, type CategoryTone } from '../../../composites/category-bar/component'
import { DescriptionList } from '../../../composites/description-list/component'
import { StatusDot, type StatusKind } from '../../../composites/status-dot/component'
import { HEALTH_LABEL, HEALTH_ORDER, Honeycomb, worstHealth, type HealthStatus } from '../../../domains/observability/honeycomb/component'
import { ServiceLogo, serviceInfo } from '../../../domains/observability/service-logo/component'
import { techOf } from '../../data/exporters'
import { infraHosts } from '../../data/infra'
import { demoTargets, inventory, type InventoryHost } from '../../data/inventory'
import { useTargets } from '../../data/prom'
import { AppLayout } from '../../layout/AppLayout'
import { PAL } from '../../palette'
import { ServicePanels } from './host/panels'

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
const WITH_PAGE = new Set(infraHosts.map((h) => h.id))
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

export function HostInventory() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const set = (patch: Record<string, string | null>, replace = false) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p)
        Object.entries(patch).forEach(([k, v]) => (v === null || v === '' ? n.delete(k) : n.set(k, v)))
        return n
      },
      { replace },
    )
  const q = params.get('q') ?? ''
  const problemsOnly = params.get('problems') === '1'
  const view = params.get('view') === 'map' ? 'map' : 'table'
  const size = params.get('fleet') === 'large' ? 'large' : 'demo'
  const g1 = (params.get('g1') ?? 'project') as Facet | typeof NONE
  const g2 = (params.get('g2') ?? NONE) as Facet | typeof NONE
  const levels = [g1, g2].filter((g): g is Facet => g !== NONE && FACETS.some((f) => f.id === g)).filter((g, i, a) => a.indexOf(g) === i)
  const sel = Object.fromEntries(FACETS.map((f) => [f.id, params.get(f.id)?.split(',').filter(Boolean) ?? []])) as Record<Facet, string[]>
  const openId = params.get('host')
  const tab = params.get('tab') ?? 'overview'

  const mock = useMemo(() => demoTargets(size), [size])
  const targets = useTargets(() => mock).data
  const hosts = useMemo(() => inventory(targets, size), [targets, size])

  const needle = q.trim().toLowerCase()
  const base = useMemo(
    () => hosts.filter((h) => (!problemsOnly || isProblem(h.status)) && (!needle || [h.id, h.ip, ...h.projects, ...h.services.map((s) => s.job)].some((x) => x.toLowerCase().includes(needle)))),
    [hosts, problemsOnly, needle],
  )
  const passes = (h: InventoryHost, skip?: Facet) => FACETS.every((f) => f.id === skip || !sel[f.id].length || valuesOf(h, f.id).some((v) => sel[f.id].includes(v)))
  const shown = base.filter((h) => passes(h))
  // Each facet counts the hosts that pass every other facet, so its numbers say what picking a value would leave.
  const facetValues = (f: Facet) => {
    const counts = new Map<string, number>()
    base.filter((h) => passes(h, f)).forEach((h) => valuesOf(h, f).forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1)))
    return [...counts].map(([id, count]) => ({ id, count })).sort((a, b) => (f === 'status' ? HEALTH_ORDER.indexOf(a.id as HealthStatus) - HEALTH_ORDER.indexOf(b.id as HealthStatus) : b.count - a.count))
  }
  const rows = buildRows(shown, levels)
  const host = hosts.find((h) => h.id === openId)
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
            <span className="font-mono text-[13px]">{r.host.id}</span>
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

  const groupSelect = (id: string, label: string, value: string, onChange: (v: string) => void, allowNone: boolean) => (
    <Select aria-label={label} className="w-40" value={value} onChange={(k) => onChange(String(k))}>
      <Label className="sr-only">{label}</Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {[...(allowNone ? [{ id: NONE, label: id === 'g1' ? 'No groups' : 'Nothing more' }] : []), ...FACETS].map((f) => (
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
    <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Hosts', to: '/observability/hosts' }, { label: 'Inventory (draft)' }]}>
      <PageHeader
        pretitle="Infrastructure · draft"
        title="Host inventory"
        description={`${hosts.length.toLocaleString()} hosts · ${uniq(hosts.flatMap((h) => h.projects)).length} projects · ${uniq(hosts.flatMap((h) => h.services.map((s) => s.job))).length} services · ${hosts.filter((h) => isProblem(h.status)).length} need attention`}
        actions={
          <>
            <SearchField aria-label="Find a host" value={q} onChange={(v) => set({ q: v }, true)}>
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input className="w-44 sm:w-56" placeholder="Host, IP, project or service" />
                <SearchField.ClearButton />
              </SearchField.Group>
            </SearchField>
            <Switch isSelected={problemsOnly} onChange={(v) => set({ problems: v ? '1' : null })}>
              <Switch.Content>
                <Switch.Control>
                  <Switch.Thumb />
                </Switch.Control>
                Problems only
              </Switch.Content>
            </Switch>
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <ToggleButtonGroup aria-label="View" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[view]} onSelectionChange={(k) => set({ view: String([...k][0]) === 'map' ? 'map' : null })}>
            <ToggleButton id="table">
              <ListUl />
              Table
            </ToggleButton>
            <ToggleButton id="map">
              <ToggleButtonGroup.Separator />
              <LayoutCells />
              Map
            </ToggleButton>
          </ToggleButtonGroup>
          <span className="flex flex-wrap items-center gap-2 whitespace-nowrap text-sm text-muted">
            Group by
            {groupSelect('g1', 'Group by', g1, (v) => set({ g1: v === 'project' ? null : v }), true)}
            {g1 !== NONE && view === 'table' && (
              <>
                then
                {groupSelect('g2', 'Then by', g2, (v) => set({ g2: v === NONE ? null : v }), true)}
              </>
            )}
          </span>
          <Select aria-label="Demo data" className="ms-auto w-48" value={size} onChange={(k) => set({ fleet: k === 'large' ? 'large' : null, host: null })}>
            <Label className="sr-only">Demo data</Label>
            <Select.Trigger>
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                <ListBox.Item id="demo" textValue="Demo inventory">
                  Demo inventory
                  <ListBox.ItemIndicator />
                </ListBox.Item>
                <ListBox.Item id="large" textValue="Large: ~2,000 hosts">
                  Large: ~2,000 hosts
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              </ListBox>
            </Select.Popover>
          </Select>
        </div>
      </PageHeader>

      {/* Facets: OR inside one facet, AND across facets (Datadog tags, Checkmk labels). */}
      <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filters">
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

      {view === 'table' && <div className="mb-3">{statusBar}</div>}
      {view === 'map' ? (
        <Card>
          <Card.Header>
            <Card.Title>{levels[0] ? `Hosts by ${levels[0]}` : 'Hosts'}</Card.Title>
            <Card.Description>A host in several {levels[0] ?? 'groups'}s shows in each of them</Card.Description>
          </Card.Header>
          <Card.Content className="flex flex-col gap-4">
            {statusBar}
            <Honeycomb
              aria-label="Hosts"
              items={shown.flatMap((h) =>
                (levels[0] ? valuesOf(h, levels[0]) : ['']).map((v) => ({ id: `${v}|${h.id}`, label: h.id, status: h.status, group: levels[0] ? valueLabel(levels[0], v) : undefined, detail: `${h.ip} · ${uniq(h.services.map((s) => s.job)).join(', ') || 'no exporter'}` })),
              )}
              onSelect={(id) => set({ host: id.split('|').pop()!, tab: null })}
              onSelectGroup={levels[0] ? (g) => toggle(levels[0], levels[0] === 'status' ? (HEALTH_ORDER.find((s) => HEALTH_LABEL[s] === g) ?? g) : g) : undefined}
              okTone={PAL.okTone}
              tint={PAL.tint}
            />
          </Card.Content>
        </Card>
      ) : (
        <DataTable
          aria-label="Hosts"
          columns={columns}
          rows={rows}
          getRowId={(r) => r.id}
          getRowLabel={(r) => (r.kind === 'host' ? r.host.id : r.value)}
          getSubRows={(r) => r.children}
          defaultExpanded={shown.length <= 300 ? groupIds(rows) : rows.slice(0, 3).map((r) => r.id)}
          key={`${levels.join()}:${size}`}
          onRowAction={(r) => (r.kind === 'host' ? set({ host: r.host.id, tab: null }) : undefined)}
          virtualized={{ height: 620 }}
          minWidth={1180}
          defaultDensity="compact"
          columnMenu
          emptyState={<p className="py-6 text-center text-sm text-muted">No host matches these filters.</p>}
        />
      )}

      <EntityDrawer
        isOpen={Boolean(host)}
        onOpenChange={(o) => !o && set({ host: null, tab: null })}
        kind="Host"
        title={host?.id ?? ''}
        subtitle={host ? `${host.ip} · ${host.os} · ${host.site}` : undefined}
        status={host && <StatusDot status={DOT[host.status]} label={HEALTH_LABEL[host.status]} size="sm" pulse={false} />}
        defaultWidth={900}
        actions={
          host && (
            <>
              {host.projects.map((p) => (
                <Chip key={p} size="sm" variant="soft">
                  {p}
                </Chip>
              ))}
              {WITH_PAGE.has(host.id) && (
                <Button size="sm" variant="secondary" className="ms-auto" onPress={() => navigate(`/observability/hosts/${host.id}`)}>
                  <ChartLine />
                  Open host
                </Button>
              )}
            </>
          )
        }
        selectedTab={tab}
        onTabChange={(t) => set({ tab: t })}
        tabs={
          host
            ? [
                {
                  id: 'overview',
                  label: 'Overview',
                  content: (
                    <div className="flex flex-col gap-5">
                      {host.note && isProblem(host.status) && <p className="rounded-xl bg-warning-soft px-3 py-2 text-sm text-warning-soft-foreground">{host.note}</p>}
                      <DescriptionList
                        columns={2}
                        size="sm"
                        items={[
                          { label: 'IP', value: host.ip },
                          { label: 'OS', value: host.os },
                          { label: 'Cluster', value: host.cluster },
                          { label: 'Env', value: host.env },
                          { label: 'CPU', value: pct(host.cpu) },
                          { label: 'Memory', value: pct(host.mem) },
                        ]}
                      />
                      <ul className="flex flex-col divide-y divide-separator" aria-label="Services on this host">
                        {host.services.map((s) => (
                          <li key={s.job + s.instance} className="flex items-center gap-3 py-2.5 text-sm">
                            <ServiceLogo name={s.job} tile />
                            <span className="flex min-w-0 flex-col">
                              <span className="font-medium">{serviceInfo(s.job).label}</span>
                              <span className="truncate font-mono text-xs text-muted">
                                {s.job} · {s.instance}
                              </span>
                            </span>
                            <span className="ms-auto">
                              <StatusDot status={s.up ? PAL.okDot : 'error'} label={s.up ? 'Up' : 'Down'} size="sm" pulse={false} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ),
                },
                // One tab per service with its panels for the last hour; services without panels show their last scrape.
                ...uniq(host.services.map((s) => s.job)).map((job) => {
                  const s = host.services.find((x) => x.job === job)!
                  const tech = techOf(job)
                  return {
                    id: job,
                    label: serviceInfo(job).label,
                    content:
                      tech && WITH_PAGE.has(host.id) ? (
                        <ServicePanels tech={tech} instance={s.instance} up={s.up} range="1h" />
                      ) : (
                        <DescriptionList
                          columns={2}
                          size="sm"
                          items={[
                            { label: 'Instance', value: <span className="font-mono">{s.instance}</span> },
                            { label: 'Health', value: s.up ? 'Up' : 'Down' },
                            { label: 'Last scrape', value: `${Math.round(s.target.lastScrapeAgo)} s ago` },
                            { label: 'Error', value: s.target.lastError || '–' },
                          ]}
                        />
                      ),
                  } satisfies { id: string; label: string; content: ReactNode }
                }),
              ]
            : undefined
        }
      />
    </AppLayout>
  )
}
