import { useMemo, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button, Card, Chip, Label, ListBox, Meter, SearchField, Select, Switch, ToggleButton, ToggleButtonGroup, toast } from '@heroui/react'
import { BellSlash, ChartLine, Database, Display, HardDrive, ListUl, Server, SquareChartBar } from '@gravity-ui/icons'
import { DataTable, type DataTableColumn } from '../../../blocks/data-table/component'
import { EntityDrawer } from '../../../blocks/entity-drawer/component'
import { FilterBar } from '../../../blocks/filter-bar/component'
import { PageHeader } from '../../../blocks/page-header/component'
import { CategoryBar, type CategoryTone } from '../../../composites/category-bar/component'
import { DescriptionList } from '../../../composites/description-list/component'
import { Signal } from '../../../composites/signal/component'
import { Sparkline } from '../../../composites/sparkline/component'
import { StatusDot, type StatusKind } from '../../../composites/status-dot/component'
import { HEALTH_LABEL, HEALTH_ORDER, Honeycomb, worstHealth, type HealthStatus } from '../../../domains/observability/honeycomb/component'
import { filterHostNav, HostNavigator, type HostNavNode } from '../../../domains/observability/host-navigator/component'
import { ServiceLogo } from '../../../domains/observability/service-logo/component'
import { fleetHosts, HOST_DETAIL, infraHosts, SITES, type HostKind, type InfraHost } from '../../data/infra'
import { servicesOn, TARGETS, TECH, UP } from '../../data/exporters'
import { useInstant } from '../../data/prom'
import { AppLayout } from '../../layout/AppLayout'
import { ServiceView } from './host/ServiceView'

const ROLES = Object.fromEntries(TARGETS.map((t) => [t.instance, t.role]))
import { meterColor, PAL } from '../../palette'

const KIND_ICON: Record<HostKind, ReactNode> = {
  'Kubernetes node': <SquareChartBar />,
  VM: <Display />,
  Database: <Database />,
  Network: <Server />,
  Storage: <HardDrive />,
}
const DOT: Record<HealthStatus, StatusKind> = { critical: 'error', warning: 'warning', ok: PAL.okDot, maintenance: PAL.calmDot, unknown: PAL.calmDot }
const dot = (s: HealthStatus) => DOT[s]
const KINDS: HostKind[] = ['Kubernetes node', 'VM', 'Database', 'Network', 'Storage']
const TONE = (s: HealthStatus) => (s === 'critical' ? 'danger' : s === 'warning' ? 'warning' : s === 'ok' ? PAL.okSegment : PAL.calmSegment) as CategoryTone
const isProblem = (h: InfraHost) => h.status === 'critical' || h.status === 'warning' || h.status === 'unknown'
/** Exporter-backed hosts have a full host page; generated ones (the large demo fleet) only the drawer. */
const WITH_PAGE = new Set(infraHosts.map((h) => h.id))
/** Above this many hosts the honeycomb rolls each cluster up into one cell and the tree opens less. */
const ROLLUP = 300

type GroupBy = 'site' | 'cluster' | 'kind'
const GROUPS: { id: GroupBy; label: string; plural: string }[] = [
  { id: 'site', label: 'Site', plural: 'Sites' },
  { id: 'cluster', label: 'Cluster', plural: 'Clusters' },
  { id: 'kind', label: 'Kind', plural: 'Kinds' },
]

const uniq = <T,>(list: T[]) => [...new Set(list)]
const leaf = (h: InfraHost): HostNavNode => ({ id: h.id, label: h.id, status: h.status })
const clusterNode = (hosts: InfraHost[], c: string): HostNavNode => ({ id: `cluster:${c}`, label: c, children: hosts.filter((h) => h.cluster === c).map(leaf) })

/** The navigator for a grouping: site → cluster → host, cluster → host, or kind → cluster → host. */
function buildTree(hosts: InfraHost[], group: GroupBy): HostNavNode[] {
  if (group === 'cluster') return uniq(hosts.map((h) => h.cluster)).map((c) => clusterNode(hosts, c))
  if (group === 'kind')
    return KINDS.filter((k) => hosts.some((h) => h.kind === k)).map((k) => {
      const of = hosts.filter((h) => h.kind === k)
      return { id: `kind:${k}`, label: k, icon: KIND_ICON[k], children: uniq(of.map((h) => h.cluster)).map((c) => clusterNode(of, c)) }
    })
  return SITES.filter((s) => hosts.some((h) => h.site === s)).map((site) => {
    const of = hosts.filter((h) => h.site === site)
    return { id: `site:${site}`, label: site, children: uniq(of.map((h) => h.cluster)).map((c) => clusterNode(of, c)) }
  })
}

const keyOf = (h: InfraHost, group: GroupBy) => (group === 'site' ? h.site : group === 'cluster' ? h.cluster : h.kind)

function inScope(h: InfraHost, scope: string | null) {
  if (!scope) return true
  if (scope.startsWith('site:')) return h.site === scope.slice(5)
  if (scope.startsWith('cluster:')) return h.cluster === scope.slice(8)
  if (scope.startsWith('kind:')) return h.kind === scope.slice(5)
  return h.id === scope
}

const avg = (list: InfraHost[], k: 'cpu' | 'mem') => Math.round(list.reduce((a, h) => a + h[k], 0) / Math.max(1, list.length))

function Usage({ label, value, mono, name }: { label: string; value: number; mono?: boolean; name?: string }) {
  return (
    <Meter aria-label={name ?? label} value={value} size="sm" color={meterColor(value, 80, 90)}>
      <div className="flex justify-between gap-2 text-sm">
        <span className={`truncate ${mono ? 'font-mono text-[13px]' : ''}`}>{label}</span>
        <Meter.Output className="tabular-nums" />
      </div>
      <Meter.Track>
        <Meter.Fill />
      </Meter.Track>
    </Meter>
  )
}

function TopN({ title, hosts, metric, onOpen }: { title: string; hosts: InfraHost[]; metric: 'cpu' | 'mem' | 'disk'; onOpen: (id: string) => void }) {
  const top = [...hosts].sort((a, b) => b[metric] - a[metric]).slice(0, 5)
  return (
    <Card>
      <Card.Header>
        <Card.Title>{title}</Card.Title>
      </Card.Header>
      <Card.Content>
        <ul className="flex flex-col gap-1" aria-label={title}>
          {top.map((h) => (
            <li key={h.id}>
              <button type="button" onClick={() => onOpen(h.id)} className="w-full rounded-lg px-2 py-1.5 text-start outline-none hover:bg-default focus-visible:ring-2 focus-visible:ring-focus">
                <Usage label={h.id} name={`${h.id} ${metric === 'mem' ? 'memory' : metric === 'cpu' ? 'CPU' : 'disk'}`} value={h[metric]} mono />
              </button>
            </li>
          ))}
        </ul>
      </Card.Content>
    </Card>
  )
}

/** One card per site, cluster or kind, worst first: hosts, a status bar and average load. Picking one scopes the page. */
function GroupCards({ hosts, group, onPick }: { hosts: InfraHost[]; group: GroupBy; onPick: (scope: string) => void }) {
  const [all, setAll] = useState(false)
  const cards = useMemo(() => {
    const by = new Map<string, InfraHost[]>()
    hosts.forEach((h) => by.set(keyOf(h, group), [...(by.get(keyOf(h, group)) ?? []), h]))
    return [...by]
      .map(([label, list]) => ({ label, list, status: worstHealth(list.map((h) => h.status)), problems: list.filter(isProblem).length }))
      .sort((a, b) => HEALTH_ORDER.indexOf(a.status) - HEALTH_ORDER.indexOf(b.status) || b.problems - a.problems)
  }, [hosts, group])
  if (cards.length < 2) return null
  const shown = all ? cards : cards.slice(0, 8)
  const plural = GROUPS.find((g) => g.id === group)!.plural
  return (
    <section aria-label={plural} className="flex flex-col gap-2">
      <ul className={`grid gap-3 sm:grid-cols-2 xl:grid-cols-4 ${all ? '' : 'max-sm:[&>li:nth-child(n+5)]:hidden'}`}>
        {shown.map((c) => {
          const sub = group === 'cluster' ? `${c.list[0].env} · ${c.list[0].site}` : `${uniq(c.list.map((h) => h.cluster)).length} clusters`
          return (
            <li key={c.label}>
              <button
                type="button"
                onClick={() => onPick(`${group}:${c.label}`)}
                aria-label={`${c.label}: ${HEALTH_LABEL[c.status]}, ${c.problems} of ${c.list.length} hosts with problems`}
                className="flex w-full flex-col gap-2.5 rounded-2xl bg-surface p-3 text-start shadow-surface outline-none hover:bg-surface-secondary focus-visible:ring-2 focus-visible:ring-focus"
              >
                <span className="flex items-center gap-2">
                  <StatusDot status={dot(c.status)} label={null} size="sm" pulse={false} />
                  <span className="truncate text-sm font-medium">{c.label}</span>
                  <span className={`ms-auto text-xs tabular-nums ${c.problems ? 'font-medium' : 'text-muted'}`}>{c.problems ? `${c.problems}/${c.list.length}` : c.list.length}</span>
                </span>
                <span className="truncate text-xs text-muted">{sub}</span>
                <CategoryBar
                  aria-hidden
                  aria-label={`${c.label} by status`}
                  show="none"
                  size="sm"
                  legend={false}
                  segments={HEALTH_ORDER.map((s) => ({ id: s, label: HEALTH_LABEL[s], value: c.list.filter((h) => h.status === s).length, tone: TONE(s) })).filter((x) => x.value > 0)}
                />
                <span className="text-xs text-muted tabular-nums">
                  Avg CPU {avg(c.list, 'cpu')}% · memory {avg(c.list, 'mem')}%
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {cards.length > 4 && (
        <Button size="sm" variant="ghost" className={`self-start ${cards.length > 8 ? '' : 'sm:hidden'}`} onPress={() => setAll((v) => !v)}>
          {all ? 'Show fewer' : `Show all ${cards.length} ${plural.toLowerCase()}`}
        </Button>
      )}
    </section>
  )
}

const pct = (v: number) => <span className={`tabular-nums ${v >= 90 ? 'font-medium text-danger' : v >= 80 ? 'text-warning' : ''}`}>{v}%</span>

const nowrap = (v: ReactNode) => <span className="whitespace-nowrap">{v}</span>

const COLUMNS: DataTableColumn<InfraHost>[] = [
  {
    id: 'host',
    header: 'Host',
    isRowHeader: true,
    width: 190,
    sortValue: (h) => h.id,
    cell: (h) => (
      <span className="flex items-center gap-2">
        <StatusDot status={dot(h.status)} label={null} size="sm" pulse={false} />
        <span className="font-mono text-[13px]">{h.id}</span>
      </span>
    ),
  },
  { id: 'status', header: 'Status', sortValue: (h) => HEALTH_ORDER.indexOf(h.status), csvValue: (h) => HEALTH_LABEL[h.status], cell: (h) => nowrap(HEALTH_LABEL[h.status]), width: 110 },
  { id: 'cluster', header: 'Cluster', sortValue: (h) => h.cluster, cell: (h) => nowrap(h.cluster), width: 170 },
  { id: 'env', header: 'Env', sortValue: (h) => h.env, cell: (h) => h.env, width: 90 },
  { id: 'site', header: 'Site', sortValue: (h) => h.site, cell: (h) => nowrap(h.site), defaultHidden: true, width: 200 },
  { id: 'kind', header: 'Kind', sortValue: (h) => h.kind, cell: (h) => nowrap(h.kind), width: 150 },
  { id: 'os', header: 'OS', sortValue: (h) => h.os, cell: (h) => nowrap(h.os), width: 180 },
  { id: 'cpu', header: 'CPU', align: 'end', sortValue: (h) => h.cpu, cell: (h) => pct(h.cpu) },
  { id: 'mem', header: 'Memory', align: 'end', sortValue: (h) => h.mem, cell: (h) => pct(h.mem) },
  { id: 'disk', header: 'Disk', align: 'end', sortValue: (h) => h.disk, cell: (h) => pct(h.disk) },
  { id: 'uptime', header: 'Up for', align: 'end', sortValue: (h) => h.uptimeDays, cell: (h) => <span className="tabular-nums">{h.uptimeDays} d</span>, defaultHidden: true },
]

const options = (values: string[]) => values.map((v) => ({ id: v, label: v }))

/** Every host as one virtualized table: search from the header, filter by cluster, env, kind and status, sort any column. */
function HostList({ hosts, params, set, onOpen }: { hosts: InfraHost[]; params: URLSearchParams; set: (p: Record<string, string | null>) => void; onOpen: (id: string) => void }) {
  const f = { cluster: params.get('cluster') ?? '', env: params.get('env') ?? '', kind: params.get('kind') ?? '', status: params.get('status') ?? '' }
  const rows = hosts.filter((h) => (!f.cluster || h.cluster === f.cluster) && (!f.env || h.env === f.env) && (!f.kind || h.kind === f.kind) && (!f.status || h.status === f.status))
  const pick = (k: keyof typeof f) => (v: string) => set({ [k]: v || null })
  return (
    <DataTable
      aria-label="Hosts"
      columns={COLUMNS}
      rows={rows}
      getRowId={(h) => h.id}
      defaultSort={{ column: 'status', direction: 'ascending' }}
      onRowAction={(h) => onOpen(h.id)}
      virtualized={{ height: 560 }}
      minWidth={1150}
      defaultDensity="compact"
      columnMenu
      exportCsv={{ filename: 'hosts.csv' }}
      summary={({ total }) => `${total.toLocaleString()} of ${hosts.length.toLocaleString()} hosts`}
      emptyState={<p className="py-6 text-center text-sm text-muted">No host matches these filters.</p>}
      toolbar={
        <FilterBar
          filters={[
            { id: 'cluster', label: 'Cluster', options: options(uniq(hosts.map((h) => h.cluster)).sort()), value: f.cluster, onChange: pick('cluster'), anyLabel: 'Any cluster', width: 'w-48' },
            { id: 'env', label: 'Env', options: options(uniq(hosts.map((h) => h.env))), value: f.env, onChange: pick('env'), anyLabel: 'Any env', width: 'w-32' },
            { id: 'kind', label: 'Kind', options: options(KINDS.filter((k) => hosts.some((h) => h.kind === k))), value: f.kind, onChange: pick('kind'), anyLabel: 'Any kind', width: 'w-44' },
            { id: 'status', label: 'Status', options: HEALTH_ORDER.map((s) => ({ id: s, label: HEALTH_LABEL[s] })), value: f.status, onChange: pick('status'), anyLabel: 'Any status', width: 'w-36' },
          ]}
          isFiltered={Boolean(f.cluster || f.env || f.kind || f.status)}
          onClear={() => set({ cluster: null, env: null, kind: null, status: null })}
        />
      }
    />
  )
}

/** Hosts across sites and clusters (VMs, Kubernetes nodes, databases, network, storage): a status tree, cluster cards, a honeycomb, top-N lists, a list and a host panel. */
export function Hosts() {
  const [params, setParams] = useSearchParams()
  const scope = params.get('scope')
  const problemsOnly = params.get('problems') === '1'
  const openId = params.get('host')
  const tab = params.get('tab') ?? 'overview'
  const q = params.get('q') ?? ''
  const group = (GROUPS.some((g) => g.id === params.get('group')) ? params.get('group') : 'cluster') as GroupBy
  const size = params.get('fleet') === 'large' ? 'large' : 'demo'
  const set = (patch: Record<string, string | null>, replace = false) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p)
        Object.entries(patch).forEach(([k, v]) => (v === null || v === '' ? n.delete(k) : n.set(k, v)))
        return n
      },
      { replace },
    )

  const fleet = fleetHosts(size)
  const tree = useMemo(() => buildTree(fleet, group), [fleet, group])
  const found = useMemo(() => (q.trim() ? filterHostNav(tree, q).hostIds : null), [tree, q])
  const matched = useMemo(() => fleet.filter((h) => (!found || found.has(h.id)) && (!problemsOnly || h.status !== 'ok')), [fleet, found, problemsOnly])
  const list = useMemo(() => matched.filter((h) => inScope(h, scope)), [matched, scope])
  const host = fleet.find((h) => h.id === openId)
  const problems = fleet.filter(isProblem).length
  const clusters = uniq(fleet.map((h) => h.cluster)).length
  const openHost = (id: string) => set({ host: id, tab: null })
  const view = params.get('view') ?? 'hosts'
  const up = useInstant(UP)
  const navigate = useNavigate()
  const scopeLabel = scope ? scope.slice(scope.indexOf(':') + 1) : ''

  return (
    <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Hosts' }]}>
      <PageHeader
        pretitle="Infrastructure"
        title="Hosts"
        description={`${fleet.length.toLocaleString()} hosts in ${clusters} clusters across ${SITES.length} sites · ${problems} need attention`}
        actions={
          <>
            {view !== 'services' && (
              <SearchField aria-label="Find a host" value={q} onChange={(v) => set({ q: v }, true)}>
                <SearchField.Group>
                  <SearchField.SearchIcon />
                  <SearchField.Input className="w-44 sm:w-56" placeholder="Find a host or cluster" />
                  <SearchField.ClearButton />
                </SearchField.Group>
              </SearchField>
            )}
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
          {/* Host first; the list is every host in one table; the service view lists every Postgres, Redis… across hosts. */}
          <ToggleButtonGroup aria-label="View" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[view]} onSelectionChange={(k) => set({ view: String([...k][0]) === 'hosts' ? null : String([...k][0]) })}>
            <ToggleButton id="hosts">
              <Server />
              By host
            </ToggleButton>
            <ToggleButton id="list">
              <ToggleButtonGroup.Separator />
              <ListUl />
              List
            </ToggleButton>
            <ToggleButton id="services">
              <ToggleButtonGroup.Separator />
              <Database />
              By service
            </ToggleButton>
          </ToggleButtonGroup>
          {view === 'hosts' && (
            <ToggleButtonGroup aria-label="Group by" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[group]} onSelectionChange={(k) => set({ group: String([...k][0]) === 'cluster' ? null : String([...k][0]), scope: null })}>
              {GROUPS.map((g, i) => (
                <ToggleButton key={g.id} id={g.id}>
                  {i > 0 && <ToggleButtonGroup.Separator />}
                  {g.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          )}
          {view !== 'services' && (
            <Select aria-label="Demo data" className="ms-auto w-48" value={size} onChange={(k) => set({ fleet: k === 'large' ? 'large' : null, scope: null, host: null })}>
              <Label className="sr-only">Demo data</Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  <ListBox.Item id="demo" textValue={`Demo: ${infraHosts.length} hosts`}>
                    Demo: {infraHosts.length} hosts
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                  <ListBox.Item id="large" textValue="Large: ~2,000 hosts">
                    Large: ~2,000 hosts
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                </ListBox>
              </Select.Popover>
            </Select>
          )}
        </div>
      </PageHeader>

      {view === 'services' ? (
        <ServiceView roles={ROLES} problemsOnly={problemsOnly} mode={params.get('show') === 'coverage' ? 'coverage' : 'list'} onModeChange={(m) => set({ show: m === 'coverage' ? 'coverage' : null })} />
      ) : view === 'list' ? (
        <HostList hosts={matched} params={params} set={set} onOpen={openHost} />
      ) : (
      <div className="grid items-start gap-4 lg:grid-cols-[17rem_1fr]">
        <Card className="order-2 lg:order-1">
          <Card.Header>
            <Card.Title>{GROUPS.find((g) => g.id === group)!.plural}</Card.Title>
            <Card.Description>{q.trim() ? `${matched.length} hosts match “${q.trim()}”` : scope ? 'Select again to show every host' : 'Pick a group or a host'}</Card.Description>
          </Card.Header>
          <Card.Content>
            <HostNavigator
              key={`${group}:${size}`}
              aria-label={`Hosts by ${group}`}
              items={tree}
              query={q}
              selectedId={scope}
              onSelect={(id) => (id && !id.includes(':') ? openHost(id) : set({ scope: id }))}
              problemsOnly={problemsOnly}
              okTone={PAL.okTone}
              defaultExpandedKeys={group !== 'cluster' ? tree.map((n) => n.id) : []}
            />
          </Card.Content>
        </Card>

        <div className="order-1 flex min-w-0 flex-col gap-4 lg:order-2">
          {!scope && !q.trim() && <GroupCards hosts={list} group={group} onPick={(s) => set({ scope: s })} />}
          <Card>
            <Card.Header>
              <Card.Title>Fleet</Card.Title>
              <Card.Description>
                {list.length.toLocaleString()} hosts{scopeLabel ? ` in ${scopeLabel}` : ''} · worst first
              </Card.Description>
            </Card.Header>
            <Card.Content className="flex flex-col gap-5">
              <CategoryBar
                aria-label="Hosts by status"
                show="value"
                size="sm"
                segments={HEALTH_ORDER.map((s) => ({ id: s, label: HEALTH_LABEL[s], value: list.filter((h) => h.status === s).length, tone: TONE(s) })).filter((s) => s.value > 0)}
                legend={false}
              />
              <Honeycomb
                aria-label="Hosts"
                items={list.map((h) => ({ id: h.id, label: h.id, status: h.status, detail: HOST_DETAIL(h), group: h.cluster }))}
                grouped={!scope?.startsWith('cluster:')}
                rollupAbove={ROLLUP}
                onSelectGroup={(c) => set({ scope: `cluster:${c}` })}
                selectedId={openId ?? undefined}
                onSelect={openHost}
                okTone={PAL.okTone}
                tint={PAL.tint}
              />
            </Card.Content>
          </Card>
          <div className="grid gap-4 md:grid-cols-3">
            <TopN title="Top CPU" hosts={list} metric="cpu" onOpen={openHost} />
            <TopN title="Top memory" hosts={list} metric="mem" onOpen={openHost} />
            <TopN title="Top disk" hosts={list} metric="disk" onOpen={openHost} />
          </div>
        </div>
      </div>
      )}

      <EntityDrawer
        isOpen={Boolean(host)}
        onOpenChange={(o) => !o && set({ host: null, tab: null })}
        kind={host?.kind ?? 'Host'}
        icon={host ? KIND_ICON[host.kind] : undefined}
        title={host?.id ?? ''}
        subtitle={host ? `${host.cluster} · ${host.site} · ${host.os}` : undefined}
        status={host && <StatusDot status={dot(host.status)} label={HEALTH_LABEL[host.status]} size="sm" pulse={false} />}
        actions={
          host && (
            <>
              {WITH_PAGE.has(host.id) && (
                <Button size="sm" variant="secondary" onPress={() => navigate(`/observability/hosts/${host.id}`)}>
                  <ChartLine />
                  Open host
                </Button>
              )}
              <Button size="sm" variant="tertiary" onPress={() => toast(`Alerts for ${host.id} silenced for 1 hour (demo)`)}>
                <BellSlash />
                Silence 1 h
              </Button>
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
                    <div className="flex flex-col gap-6">
                      <div className="flex flex-wrap items-center gap-1.5" aria-label="Services on this host">
                        {servicesOn(up.data, host.id).map((svc) => (
                          <Chip key={svc.tech} size="sm" variant="soft" color={svc.up ? 'default' : 'danger'}>
                            <ServiceLogo name={svc.tech} size="sm" />
                            {TECH[svc.tech].label}
                            {!svc.up && ' · down'}
                          </Chip>
                        ))}
                        {!servicesOn(up.data, host.id).length && <span className="text-sm text-muted">No exporter: watched by checks only.</span>}
                      </div>
                      {host.problems.length > 0 && (
                        <ul className={`flex flex-col gap-1 rounded-xl px-3 py-2 text-sm ${host.status === 'critical' ? 'bg-danger-soft text-danger-soft-foreground' : host.status === 'warning' ? 'bg-warning-soft text-warning-soft-foreground' : 'bg-surface-secondary'}`} aria-label="Problems">
                          {host.problems.map((p) => (
                            <li key={p}>{p}</li>
                          ))}
                        </ul>
                      )}
                      <section aria-labelledby="cpu-h" className="flex flex-col gap-2">
                        <div className="flex items-baseline justify-between">
                          <h3 id="cpu-h" className="text-sm font-medium">
                            CPU, last hour
                          </h3>
                          <span className="font-mono text-2xl font-semibold tabular-nums">{host.cpu}%</span>
                        </div>
                        <Sparkline data={host.cpuTrend} type="area" color={host.cpu >= 85 ? 'var(--danger)' : 0} width="100%" height={64} aria-label={`CPU of ${host.id}, last hour`} className="w-full" />
                      </section>
                      <div className="flex flex-col gap-3">
                        <Usage label="Memory" value={host.mem} />
                        <Usage label="Disk /" value={host.disk} />
                      </div>
                      <DescriptionList
                        columns={2}
                        size="sm"
                        items={[
                          { label: 'Kind', value: host.kind },
                          { label: 'Cluster', value: host.cluster },
                          { label: 'Env', value: host.env },
                          { label: 'Site', value: host.site },
                          { label: 'OS', value: host.os },
                          { label: 'Up for', value: `${host.uptimeDays} days` },
                          { label: 'Network', value: <Signal value={host.net} label={`${host.id} network`} showLabel size="sm" /> },
                        ]}
                      />
                    </div>
                  ),
                },
                {
                  id: 'problems',
                  label: 'Problems',
                  count: host.problems.length,
                  content: host.problems.length ? (
                    <ul className="flex flex-col divide-y divide-separator" aria-label="Problems">
                      {host.problems.map((p) => (
                        <li key={p} className="flex items-center gap-3 py-2.5 text-sm">
                          <StatusDot status={dot(host.status)} label={null} size="sm" />
                          {p}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted">Nothing is wrong with this host.</p>
                  ),
                },
              ]
            : undefined
        }
      />
    </AppLayout>
  )
}
