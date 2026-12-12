import { useMemo, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button, Card, Chip, Label, ListBox, Meter, SearchField, Select, Switch, ToggleButton, ToggleButtonGroup, toast } from '@heroui/react'
import { BellSlash, ChartLine, Database, Display, HardDrive, ListUl, Server, SquareChartBar } from '@gravity-ui/icons'
import { EntityDrawer } from '../../../blocks/entity-drawer/component'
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
import { demoTargets, inventory, projectsOf } from '../../data/inventory'
import { InventoryList } from './host/InventoryList'
import { servicesOn, TARGETS, TECH, UP } from '../../data/exporters'
import { useInstant, useTargets } from '../../data/prom'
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

type GroupBy = 'project' | 'site' | 'cluster' | 'kind'
const GROUPS: { id: GroupBy; label: string; plural: string }[] = [
  { id: 'project', label: 'Project', plural: 'Projects' },
  { id: 'cluster', label: 'Cluster', plural: 'Clusters' },
  { id: 'site', label: 'Site', plural: 'Sites' },
  { id: 'kind', label: 'Kind', plural: 'Kinds' },
]
/** How the honeycomb splits the hosts: by Prometheus job (a host with several exporters sits in each), or one tag. */
type Split = 'job' | 'project' | 'cluster' | 'none'
const SPLITS: { id: Split; label: string }[] = [
  { id: 'job', label: 'Job' },
  { id: 'project', label: 'Project' },
  { id: 'cluster', label: 'Cluster' },
  { id: 'none', label: 'Nothing' },
]

const uniq = <T,>(list: T[]) => [...new Set(list)]
// Host rows are "host:<id>" (plus "@<group>" when a host sits in several groups), groups "<grouping>:<value>".
/** Words besides the name that find a host in the tree's search: its IPs, aliases. */
type Keywords = Map<string, string[]>
const leaf = (h: InfraHost, kw: Keywords, under?: string): HostNavNode => ({ id: `host:${h.id}${under ? `@${under}` : ''}`, label: h.id, status: h.status, keywords: kw.get(h.id) })
const hostIdOf = (navId: string) => navId.slice(5).split('@')[0]
const clusterNode = (hosts: InfraHost[], c: string, kw: Keywords): HostNavNode => ({ id: `cluster:${c}`, label: c, children: hosts.filter((h) => h.cluster === c).map((h) => leaf(h, kw)) })

/** The navigator for a grouping: project → host (a shared host under each of its projects), site → cluster → host, cluster → host, or kind → cluster → host. */
function buildTree(hosts: InfraHost[], group: GroupBy, kw: Keywords): HostNavNode[] {
  if (group === 'project')
    return uniq(hosts.flatMap((h) => projectsOf(h.id)))
      .sort()
      .map((p) => ({ id: `project:${p}`, label: p, children: hosts.filter((h) => projectsOf(h.id).includes(p)).map((h) => leaf(h, kw, p)) }))
  if (group === 'cluster') return uniq(hosts.map((h) => h.cluster)).map((c) => clusterNode(hosts, c, kw))
  if (group === 'kind')
    return KINDS.filter((k) => hosts.some((h) => h.kind === k)).map((k) => {
      const of = hosts.filter((h) => h.kind === k)
      return { id: `kind:${k}`, label: k, icon: KIND_ICON[k], children: uniq(of.map((h) => h.cluster)).map((c) => clusterNode(of, c, kw)) }
    })
  return SITES.filter((s) => hosts.some((h) => h.site === s)).map((site) => {
    const of = hosts.filter((h) => h.site === site)
    return { id: `site:${site}`, label: site, children: uniq(of.map((h) => h.cluster)).map((c) => clusterNode(of, c, kw)) }
  })
}

const keysOf = (h: InfraHost, group: GroupBy) => (group === 'project' ? projectsOf(h.id) : [group === 'site' ? h.site : group === 'cluster' ? h.cluster : h.kind])

function inScope(h: InfraHost, scope: string | null, jobs: Map<string, string[]>) {
  if (!scope) return true
  if (scope.startsWith('project:')) return projectsOf(h.id).includes(scope.slice(8))
  if (scope.startsWith('job:')) return (jobs.get(h.id) ?? []).includes(scope.slice(4))
  if (scope.startsWith('site:')) return h.site === scope.slice(5)
  if (scope.startsWith('cluster:')) return h.cluster === scope.slice(8)
  if (scope.startsWith('kind:')) return h.kind === scope.slice(5)
  return h.id === hostIdOf(scope)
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
    hosts.forEach((h) => keysOf(h, group).forEach((k) => by.set(k, [...(by.get(k) ?? []), h])))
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
          const sub = group === 'cluster' ? `${c.list[0].env} · ${c.list[0].site}` : group === 'project' ? uniq(c.list.map((h) => h.cluster)).slice(0, 3).join(', ') : `${uniq(c.list.map((h) => h.cluster)).length} clusters`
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

/** Hosts across sites and clusters (VMs, Kubernetes nodes, databases, network, storage): a status tree, cluster cards, a honeycomb, top-N lists, a list and a host panel. */
export function Hosts() {
  const [params, setParams] = useSearchParams()
  const scope = params.get('scope')
  const problemsOnly = params.get('problems') === '1'
  const openId = params.get('host')
  const tab = params.get('tab') ?? 'overview'
  const q = params.get('q') ?? ''
  const group = (GROUPS.some((g) => g.id === params.get('group')) ? params.get('group') : 'project') as GroupBy
  const split = (SPLITS.some((g) => g.id === params.get('split')) ? params.get('split') : 'job') as Split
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
  // Every scrape target, folded into one record per host: which jobs (exporters) run where, and whether they answer.
  const mock = useMemo(() => demoTargets(size), [size])
  const targets = useTargets(() => mock).data
  const inventoryHosts = useMemo(() => inventory(targets, size), [targets, size])
  const jobs = useMemo(() => new Map(inventoryHosts.map((h) => [h.id, uniq(h.services.map((x) => x.job))])), [inventoryHosts])
  const downJobs = useMemo(() => new Map(inventoryHosts.map((h) => [h.id, h.services.filter((x) => !x.up).map((x) => x.job)])), [inventoryHosts])
  const tree = useMemo(() => buildTree(fleet, group, new Map(inventoryHosts.map((h) => [h.id, [h.ip]]))), [fleet, group, inventoryHosts])
  const found = useMemo(() => (q.trim() ? new Set([...filterHostNav(tree, q).hostIds].map(hostIdOf)) : null), [tree, q])
  const matched = useMemo(() => fleet.filter((h) => (!found || found.has(h.id)) && (!problemsOnly || h.status !== 'ok')), [fleet, found, problemsOnly])
  const list = useMemo(() => matched.filter((h) => inScope(h, scope, jobs)), [matched, scope, jobs])
  const host = fleet.find((h) => h.id === openId)
  const problems = fleet.filter(isProblem).length
  const clusters = uniq(fleet.map((h) => h.cluster)).length
  const openHost = (id: string) => set({ host: id, tab: null })
  const view = params.get('view') === 'list' || params.get('view') === 'services' ? params.get('view')! : 'hosts'
  const shownIds = new Set(matched.map((h) => h.id))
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
                  <SearchField.Input className="w-44 sm:w-56" placeholder="Host, IP or cluster" />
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
          {/* Host first (tree + honeycomb); then every Postgres, Redis… across hosts; then every host as one table. */}
          <ToggleButtonGroup aria-label="View" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[view]} onSelectionChange={(k) => set({ view: String([...k][0]) === 'hosts' ? null : String([...k][0]) })}>
            <ToggleButton id="hosts">
              <Server />
              By host
            </ToggleButton>
            <ToggleButton id="services">
              <ToggleButtonGroup.Separator />
              <Database />
              By service
            </ToggleButton>
            <ToggleButton id="list">
              <ToggleButtonGroup.Separator />
              <ListUl />
              List
            </ToggleButton>
          </ToggleButtonGroup>
          {view === 'hosts' && (
            <ToggleButtonGroup aria-label="Group by" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[group]} onSelectionChange={(k) => set({ group: String([...k][0]) === 'project' ? null : String([...k][0]), scope: null })}>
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
        <InventoryList hosts={inventoryHosts.filter((h) => shownIds.has(h.id))} params={params} set={set} onOpen={openHost} />
      ) : (
      <div className="grid items-start gap-4 lg:grid-cols-[17rem_1fr]">
        <Card className="order-2 lg:order-1">
          <Card.Header>
            <Card.Title>{GROUPS.find((g) => g.id === group)!.plural}</Card.Title>
            <Card.Description>{q.trim() ? `${matched.length} ${matched.length === 1 ? 'host matches' : 'hosts match'} “${q.trim()}”` : scope ? 'Select again to show every host' : 'Pick a group or a host'}</Card.Description>
          </Card.Header>
          <Card.Content>
            <HostNavigator
              key={`${group}:${size}`}
              aria-label={`Hosts by ${group}`}
              items={tree}
              query={q}
              selectedId={scope}
              onSelect={(id) => (id?.startsWith('host:') ? openHost(hostIdOf(id)) : set({ scope: id }))}
              problemsOnly={problemsOnly}
              okTone={PAL.okTone}
              defaultExpandedKeys={group === 'site' || group === 'kind' ? tree.map((n) => n.id) : []}
            />
          </Card.Content>
        </Card>

        <div className="order-1 flex min-w-0 flex-col gap-4 lg:order-2">
          {!scope && !q.trim() && <GroupCards hosts={list} group={group} onPick={(s) => set({ scope: s })} />}
          <Card>
            <Card.Header>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <Card.Title>Fleet</Card.Title>
                  <Card.Description>
                    {list.length.toLocaleString()} {list.length === 1 ? 'host' : 'hosts'}{scopeLabel ? ` in ${scopeLabel}` : ''} · worst first{split === 'job' ? ' · a host shows in each of its jobs' : ''}
                  </Card.Description>
                </div>
                <span className="flex items-center gap-2 text-sm text-muted">
                  Split by
                  <Select aria-label="Split the map by" className="w-32" value={split} onChange={(k) => set({ split: k === 'job' ? null : String(k) })}>
                    <Label className="sr-only">Split the map by</Label>
                    <Select.Trigger>
                      <Select.Value />
                      <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                      <ListBox>
                        {SPLITS.map((x) => (
                          <ListBox.Item key={x.id} id={x.id} textValue={x.label}>
                            {x.label}
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        ))}
                      </ListBox>
                    </Select.Popover>
                  </Select>
                </span>
              </div>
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
                items={list.flatMap((h) => {
                  const hostJobs = jobs.get(h.id) ?? []
                  const groups = split === 'job' ? (hostJobs.length ? hostJobs : ['no exporter']) : split === 'project' ? projectsOf(h.id) : split === 'cluster' ? [h.cluster] : ['']
                  // One cell per host and group: a host running node and postgres sits in both job blocks. The tooltip names it.
                  return groups.map((g) => ({
                    id: `${g}|${h.id}`,
                    label: h.id,
                    status: split === 'job' && (downJobs.get(h.id) ?? []).includes(g) ? ('critical' as const) : h.status,
                    detail: `${hostJobs.join(', ') || 'no exporter'} · ${HOST_DETAIL(h)}`,
                    group: split === 'none' ? undefined : g,
                  }))
                })}
                grouped={split !== 'none' && !(scope ?? '').startsWith(`${split}:`)}
                groupIcon={split === 'job' ? (g) => (g === 'no exporter' ? null : <ServiceLogo name={g} size="sm" />) : undefined}
                rollupAbove={ROLLUP}
                onSelectGroup={split === 'none' ? undefined : (g) => set({ scope: `${split}:${g}` })}
                selectedId={openId ? `${(split === 'job' ? jobs.get(openId)?.[0] : split === 'project' ? projectsOf(openId)[0] : split === 'cluster' ? host?.cluster : '') ?? ''}|${openId}` : undefined}
                onSelect={(id) => openHost(id.split('|').pop()!)}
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
