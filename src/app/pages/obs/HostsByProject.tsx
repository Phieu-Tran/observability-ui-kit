// Demo page, not part of the kit: one Prometheus watches every host, hosts are split by the project they serve (a
// `project` label on the targets), and the scrape job (node, windows, postgres, blackbox…) is a second filter.
// Built only from kit pieces; copy it into a project that monitors this way.
import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button, Card, Label, ListBox, SearchField, Select, Switch, ToggleButton, ToggleButtonGroup } from '@heroui/react'
import { ChartLine, LayoutCells, ListUl } from '@gravity-ui/icons'
import { DataTable, type DataTableColumn } from '../../../blocks/data-table/component'
import { EntityDrawer } from '../../../blocks/entity-drawer/component'
import { FilterBar } from '../../../blocks/filter-bar/component'
import { PageHeader } from '../../../blocks/page-header/component'
import { CategoryBar, type CategoryTone } from '../../../composites/category-bar/component'
import { DescriptionList } from '../../../composites/description-list/component'
import { StatusDot, type StatusKind } from '../../../composites/status-dot/component'
import { HEALTH_LABEL, HEALTH_ORDER, Honeycomb, worstHealth, type HealthStatus } from '../../../domains/observability/honeycomb/component'
import { filterHostNav, HostNavigator, type HostNavNode } from '../../../domains/observability/host-navigator/component'
import { PROBES, scrapeMock } from '../../data/exporters'
import { fleetHosts, infraHosts } from '../../data/infra'
import type { ScrapeTarget } from '../../data/prom'
import { useTargets } from '../../data/prom'
import { AppLayout } from '../../layout/AppLayout'
import { PAL } from '../../palette'

/** Instance → host: drop the scheme, the port and the path ("https://a.io/x" → "a.io", "sgp-pg-01:9187" → "sgp-pg-01"). */
const hostOf = (instance: string) => instance.replace(/^[a-z]+:\/\//i, '').split(/[/:]/)[0]

/** Every target of the demo: the exporters, plus blackbox TCP / ICMP probes (they point at hosts). */
function demoTargets(size: 'demo' | 'large'): ScrapeTarget[] {
  const base = scrapeMock()
  const probes: ScrapeTarget[] = PROBES.filter((p) => p.job !== 'blackbox-http').map((p, i) => ({
    job: p.job,
    instance: p.instance,
    health: p.up ? 'up' : 'down',
    lastScrapeAgo: 2 + ((i * 5) % 13),
    lastScrapeDuration: p.up ? 0.004 + (i % 4) * 0.002 : 5,
    lastError: p.up ? '' : 'probe failed: connection refused',
    scrapeInterval: '30s',
  }))
  if (size === 'demo') return [...base, ...probes]
  // The large fleet: one OS exporter target per generated host; unreachable or silent hosts are down.
  const known = new Set(infraHosts.map((h) => h.id))
  const extra: ScrapeTarget[] = fleetHosts('large')
    .filter((h) => !known.has(h.id))
    .map((h, i) => {
      const win = h.os.startsWith('Windows')
      const down = h.status === 'unknown' || h.problems[0] === 'Host unreachable (ICMP)'
      return {
        job: win ? 'windows' : 'node',
        instance: `${h.id}:${win ? 9182 : 9100}`,
        health: down ? 'down' : 'up',
        lastScrapeAgo: down ? 600 : 1 + ((i * 7) % 14),
        lastScrapeDuration: down ? 10 : 0.01 + (i % 9) * 0.004,
        lastError: down ? `Get "http://${h.id}:${win ? 9182 : 9100}/metrics": context deadline exceeded` : '',
        scrapeInterval: '15s',
      }
    })
  return [...base, ...probes, ...extra]
}

/**
 * The project a host serves. In Prometheus this is a `project` label set in the scrape config or by relabelling;
 * the demo derives it from the host name.
 */
function projectOf(id: string): string {
  const n = Number(id.match(/(\d+)$/)?.[1] ?? 0)
  if (/^sgp-pg-0[12]/.test(id)) return 'billing'
  if (/^(sgp-pg-03|fra-redis)/.test(id)) return 'checkout'
  if (/^(sgp-pg-04|sgp-vm-0[234]$)/.test(id)) return 'logging'
  if (/^sgp-vm-01$/.test(id)) return 'data-platform'
  if (/^(sgp-k8s|fra-k8s)/.test(id)) return 'platform'
  if (/^(sgp-sw|hcm-fw)/.test(id)) return 'network'
  if (/^fra-nfs/.test(id)) return 'shared-storage'
  if (/^hcm-win/.test(id)) return 'office'
  if (/^(sgp-stg|stg-k8s|fra-stg)/.test(id)) return 'staging'
  if (/^fra-vsp/.test(id)) return 'mail'
  if (/^hcm-lab/.test(id)) return 'lab'
  if (/^fra-vm/.test(id)) return n % 3 ? 'outsource' : 'partner-portal'
  if (/^sgp-vm/.test(id)) return n % 4 === 0 ? 'ai-platform' : 'crm-app'
  return 'other'
}

const DOT: Record<HealthStatus, StatusKind> = { critical: 'error', warning: 'warning', ok: PAL.okDot, maintenance: PAL.calmDot, unknown: PAL.calmDot }
const TONE = (s: HealthStatus) => (s === 'critical' ? 'danger' : s === 'warning' ? 'warning' : s === 'ok' ? PAL.okSegment : PAL.calmSegment) as CategoryTone
const took = (s: number) => (s >= 1 ? `${Math.round(s * 10) / 10} s` : `${Math.round(s * 1000)} ms`)
const ago = (s: number) => (s < 60 ? `${Math.round(s)} s ago` : s < 3600 ? `${Math.round(s / 60)} min ago` : `${Math.round(s / 3600)} h ago`)
/** Above this many hosts the honeycomb starts with the hosts that have a problem; the rest are one click away. */
const MANY = 300
const ANY = '__any'

interface HostRow {
  id: string
  project: string
  status: HealthStatus
  targets: ScrapeTarget[]
  down: number
  /** Alert state from the inventory (CPU, disk…) when the host is known; a down target always wins. */
  note?: string
}

/** A target's own state; the host adds what its alerts say (here: the demo inventory). */
const targetStatus = (t: ScrapeTarget): HealthStatus => (t.health === 'down' ? 'critical' : t.health === 'unknown' ? 'unknown' : 'ok')

export function HostsByProject() {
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
  const job = params.get('job')
  const project = params.get('project')
  const problemsOnly = params.get('problems') === '1'
  const view = params.get('view') === 'list' ? 'list' : 'overview'
  const size = params.get('fleet') === 'large' ? 'large' : 'demo'
  const openId = params.get('host')
  const [showAll, setShowAll] = useState(false)

  // Real targets when the app talks to Prometheus (VITE_PROMETHEUS_URL); the demo targets otherwise.
  const mock = useMemo(() => demoTargets(size), [size])
  const live = useTargets(() => mock)
  const targets = live.data
  const inventory = useMemo(() => new Map(fleetHosts(size).map((h) => [h.id, h])), [size])

  const hosts = useMemo(() => {
    const by = new Map<string, ScrapeTarget[]>()
    targets.forEach((t) => by.set(hostOf(t.instance), [...(by.get(hostOf(t.instance)) ?? []), t]))
    return [...by].map(([id, ts]): HostRow => {
      const inv = inventory.get(id)
      const fromTargets = worstHealth(ts.map(targetStatus))
      const status = fromTargets !== 'ok' ? fromTargets : inv && inv.status !== 'unknown' && inv.status !== 'critical' ? inv.status : 'ok'
      return { id, project: projectOf(id), status, targets: ts, down: ts.filter((t) => t.health !== 'up').length, note: inv?.problems[0] }
    })
  }, [targets, inventory])

  // Jobs, the ones with targets down first.
  const jobs = useMemo(() => {
    const by = new Map<string, ScrapeTarget[]>()
    targets.forEach((t) => by.set(t.job, [...(by.get(t.job) ?? []), t]))
    return [...by]
      .map(([id, ts]) => ({ id, targets: ts, down: ts.filter((t) => t.health !== 'up').length, interval: ts[0].scrapeInterval }))
      .sort((a, b) => b.down - a.down || b.targets.length - a.targets.length)
  }, [targets])

  // A host matches the job filter when one of its targets belongs to the job; it then shows that job's state.
  const byJob = useMemo(
    () =>
      hosts
        .map((h) => {
          const ts = job ? h.targets.filter((t) => t.job === job) : h.targets
          return ts.length ? { ...h, targets: ts, down: ts.filter((t) => t.health !== 'up').length, status: job ? worstHealth(ts.map(targetStatus)) : h.status } : null
        })
        .filter((h): h is HostRow => h !== null),
    [hosts, job],
  )

  // Project → host, the projects with problems first.
  const projects = useMemo(() => {
    const by = new Map<string, HostRow[]>()
    byJob.forEach((h) => by.set(h.project, [...(by.get(h.project) ?? []), h]))
    return [...by]
      .map(([id, hs]) => ({ id, hosts: hs, status: worstHealth(hs.map((h) => h.status)), problems: hs.filter((h) => h.status !== 'ok').length }))
      .sort((a, b) => HEALTH_ORDER.indexOf(a.status) - HEALTH_ORDER.indexOf(b.status) || b.problems - a.problems || a.id.localeCompare(b.id))
  }, [byJob])
  const tree: HostNavNode[] = useMemo(() => projects.map((p) => ({ id: `project:${p.id}`, label: p.id, children: p.hosts.map((h) => ({ id: h.id, label: h.id, status: h.status })) })), [projects])
  const found = useMemo(() => (q.trim() ? filterHostNav(tree, q) : null), [tree, q])

  const shownHosts = byJob.filter((h) => (!found || found.hostIds.has(h.id)) && (!project || h.project === project) && (!problemsOnly || h.status !== 'ok'))
  const shownIds = new Set(shownHosts.map((h) => h.id))
  const shownTargets = targets.filter((t) => shownIds.has(hostOf(t.instance)) && (!job || t.job === job) && (!problemsOnly || t.health !== 'up'))
  const problemHosts = shownHosts.filter((h) => h.status !== 'ok')
  const trimmed = shownHosts.length > MANY && !showAll && !problemsOnly
  const cells = trimmed ? problemHosts : shownHosts
  const down = targets.filter((t) => t.health !== 'up')
  const host = hosts.find((h) => h.id === openId)
  const openHost = (id: string) => set({ host: id })

  return (
    <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Hosts', to: '/observability/hosts' }, { label: 'By project' }]}>
      <PageHeader
        pretitle="Infrastructure · Prometheus"
        title="Hosts by project"
        description={`${hosts.length.toLocaleString()} hosts in ${new Set(hosts.map((h) => h.project)).size} projects · ${targets.length.toLocaleString()} targets in ${jobs.length} jobs · ${down.length} down`}
        actions={
          <>
            <SearchField aria-label="Find a host or project" value={q} onChange={(v) => set({ q: v }, true)}>
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input className="w-44 sm:w-56" placeholder="Find a host or project" />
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
          <ToggleButtonGroup aria-label="View" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[view]} onSelectionChange={(k) => set({ view: String([...k][0]) === 'list' ? 'list' : null })}>
            <ToggleButton id="overview">
              <LayoutCells />
              Overview
            </ToggleButton>
            <ToggleButton id="list">
              <ToggleButtonGroup.Separator />
              <ListUl />
              Targets
            </ToggleButton>
          </ToggleButtonGroup>
          {/* The job is a second filter: "which of these hosts run Postgres", not the way hosts are grouped. */}
          <Select aria-label="Job" className="w-56" value={job ?? ANY} onChange={(k) => set({ job: k === ANY || k == null ? null : String(k) })}>
            <Label className="sr-only">Job</Label>
            <Select.Trigger>
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                <ListBox.Item id={ANY} textValue={`Every job (${jobs.length})`}>
                  Every job ({jobs.length})
                  <ListBox.ItemIndicator />
                </ListBox.Item>
                {jobs.map((j) => (
                  <ListBox.Item key={j.id} id={j.id} textValue={j.id}>
                    <span className="flex w-full items-center gap-2">
                      <span className="font-mono text-[13px]">{j.id}</span>
                      <span className={`ms-auto text-xs tabular-nums ${j.down ? 'text-danger' : 'text-muted'}`}>{j.down ? `${j.down} down · ` : ''}{j.targets.length}</span>
                    </span>
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>
          {live.source === 'mock' && (
            <Select aria-label="Demo data" className="ms-auto w-48" value={size} onChange={(k) => set({ fleet: k === 'large' ? 'large' : null, host: null, job: null })}>
              <Label className="sr-only">Demo data</Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  <ListBox.Item id="demo" textValue="Demo targets">
                    Demo targets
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

      {view === 'list' ? (
        <TargetList targets={shownTargets} hosts={hosts} params={params} set={set} onOpen={openHost} />
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-[19rem_1fr]">
          <Card className="order-2 lg:order-1">
            <Card.Header>
              <Card.Title>Projects</Card.Title>
              <Card.Description>{q.trim() ? `${shownHosts.length} hosts match “${q.trim()}”` : project ? 'Select again to show every project' : 'Pick a project or a host'}</Card.Description>
            </Card.Header>
            <Card.Content>
              <HostNavigator
                key={`${size}:${job ?? ''}`}
                aria-label="Hosts by project"
                items={tree}
                query={q}
                selectedId={project ? `project:${project}` : null}
                onSelect={(id) => (!id ? set({ project: null }) : id.startsWith('project:') ? set({ project: id.slice(8) }) : openHost(id))}
                problemsOnly={problemsOnly}
                okTone={PAL.okTone}
                defaultExpandedKeys={[]}
              />
            </Card.Content>
          </Card>

          <div className="order-1 flex min-w-0 flex-col gap-4 lg:order-2">
            <Card>
              <Card.Header>
                <Card.Title>{project ?? 'Every project'}</Card.Title>
                <Card.Description>
                  {shownHosts.length.toLocaleString()} hosts{job ? ` running ${job}, coloured by that job` : ', coloured by their worst job or alert'}
                </Card.Description>
              </Card.Header>
              <Card.Content className="flex flex-col gap-4">
                <CategoryBar
                  aria-label="Hosts by status"
                  show="value"
                  size="sm"
                  legend={false}
                  segments={HEALTH_ORDER.map((s) => ({ id: s, label: HEALTH_LABEL[s], value: shownHosts.filter((h) => h.status === s).length, tone: TONE(s) })).filter((s) => s.value > 0)}
                />
                {trimmed && (
                  <div className="flex flex-wrap items-center gap-2 text-sm text-muted" role="status">
                    Showing the {problemHosts.length} hosts with a problem; {(shownHosts.length - problemHosts.length).toLocaleString()} healthy hosts are hidden.
                    <Button size="sm" variant="ghost" onPress={() => setShowAll(true)}>
                      Show all {shownHosts.length.toLocaleString()}
                    </Button>
                  </div>
                )}
                <Honeycomb
                  aria-label="Hosts"
                  size={cells.length > MANY ? 'sm' : 'md'}
                  grouped={!project}
                  rollupAbove={trimmed ? 0 : MANY}
                  onSelectGroup={(p) => set({ project: p })}
                  items={cells.map((h) => ({
                    id: h.id,
                    group: h.project,
                    label: h.id,
                    status: h.status,
                    detail: h.down ? `${h.down} of ${h.targets.length} targets down` : h.note && h.status !== 'ok' ? h.note : `${h.targets.map((t) => t.job).join(', ')}`,
                  }))}
                  selectedId={openId ?? undefined}
                  onSelect={openHost}
                  okTone={PAL.okTone}
                  tint={PAL.tint}
                />
              </Card.Content>
            </Card>

            <Card>
              <Card.Header>
                <Card.Title>Targets down</Card.Title>
                <Card.Description>What Prometheus saw on the last scrape</Card.Description>
              </Card.Header>
              <Card.Content>
                {shownTargets.some((t) => t.health !== 'up') ? (
                  <ul className="flex flex-col divide-y divide-separator" aria-label="Targets down">
                    {shownTargets
                      .filter((t) => t.health !== 'up')
                      .slice(0, 8)
                      .map((t) => (
                        <li key={t.job + t.instance}>
                          <button type="button" onClick={() => openHost(hostOf(t.instance))} className="flex w-full flex-col gap-0.5 rounded-lg px-2 py-2 text-start outline-none hover:bg-default focus-visible:ring-2 focus-visible:ring-focus">
                            <span className="flex items-center gap-2 text-sm">
                              <StatusDot status="error" label={null} size="sm" pulse={false} />
                              <span className="font-mono text-[13px]">{t.instance}</span>
                              <span className="text-muted">· {t.job}</span>
                              <span className="ms-auto text-xs text-muted">{ago(t.lastScrapeAgo)}</span>
                            </span>
                            <span className="truncate ps-5 text-xs text-muted">{t.lastError}</span>
                          </button>
                        </li>
                      ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted">Every target answered its last scrape.</p>
                )}
                {shownTargets.filter((t) => t.health !== 'up').length > 8 && (
                  <Button size="sm" variant="ghost" className="mt-2" onPress={() => set({ view: 'list', health: 'down' })}>
                    All {shownTargets.filter((t) => t.health !== 'up').length} targets down
                  </Button>
                )}
              </Card.Content>
            </Card>
          </div>
        </div>
      )}

      <EntityDrawer
        isOpen={Boolean(host)}
        onOpenChange={(o) => !o && set({ host: null })}
        kind="Host"
        title={host?.id ?? ''}
        subtitle={host ? `${host.project} · ${host.targets.length} targets · ${[...new Set(host.targets.map((t) => t.job))].join(', ')}` : undefined}
        status={host && <StatusDot status={DOT[host.status]} label={HEALTH_LABEL[host.status]} size="sm" pulse={false} />}
        actions={
          host &&
          infraHosts.some((h) => h.id === host.id) && (
            <Button size="sm" variant="secondary" onPress={() => navigate(`/observability/hosts/${host.id}`)}>
              <ChartLine />
              Open host
            </Button>
          )
        }
        // Tabs, like the Hosts drawer: the panel is the focusable scroll region.
        tabs={
          host
            ? [
                {
                  id: 'targets',
                  label: 'Targets',
                  count: host.targets.length,
                  content: (
          <div className="flex flex-col gap-5">
            {host.note && host.status !== 'ok' && <p className="rounded-xl bg-warning-soft px-3 py-2 text-sm text-warning-soft-foreground">{host.note}</p>}
            <ul className="flex flex-col divide-y divide-separator" aria-label="Targets on this host">
              {host.targets.map((t) => (
                <li key={t.job + t.instance} className="flex flex-col gap-1 py-2.5">
                  <span className="flex items-center gap-2 text-sm">
                    <StatusDot status={t.health === 'up' ? PAL.okDot : 'error'} label={t.health === 'up' ? 'Up' : 'Down'} size="sm" pulse={false} />
                    <span className="font-mono text-[13px]">{t.instance}</span>
                    <span className="ms-auto text-xs text-muted">{t.job}</span>
                  </span>
                  <DescriptionList
                    size="sm"
                    columns={3}
                    items={[
                      { label: 'Last scrape', value: ago(t.lastScrapeAgo) },
                      { label: 'Took', value: took(t.lastScrapeDuration) },
                      { label: 'Interval', value: t.scrapeInterval },
                    ]}
                  />
                  {t.lastError && <span className="text-xs text-danger">{t.lastError}</span>}
                </li>
              ))}
            </ul>
          </div>
                  ),
                },
              ]
            : undefined
        }
      />
    </AppLayout>
  )
}

/** Every target, like Prometheus's Targets page: one virtualized table, filter by job and health. */
function TargetList({ targets, hosts, params, set, onOpen }: { targets: ScrapeTarget[]; hosts: HostRow[]; params: URLSearchParams; set: (p: Record<string, string | null>) => void; onOpen: (id: string) => void }) {
  const health = params.get('health') ?? ''
  const rows = targets.filter((t) => !health || t.health === health)
  const statusOf = useMemo(() => new Map(hosts.map((h) => [h.id, h.status])), [hosts])
  const columns: DataTableColumn<ScrapeTarget>[] = [
    {
      id: 'instance',
      header: 'Instance',
      isRowHeader: true,
      width: 260,
      sortValue: (t) => t.instance,
      cell: (t) => (
        <span className="flex items-center gap-2 whitespace-nowrap">
          <StatusDot status={t.health === 'up' ? PAL.okDot : 'error'} label={null} size="sm" pulse={false} />
          <span className="font-mono text-[13px]">{t.instance}</span>
        </span>
      ),
    },
    { id: 'job', header: 'Job', width: 150, sortValue: (t) => t.job, cell: (t) => <span className="whitespace-nowrap font-mono text-[13px]">{t.job}</span> },
    { id: 'health', header: 'Health', width: 100, sortValue: (t) => (t.health === 'up' ? 1 : 0), cell: (t) => (t.health === 'up' ? 'Up' : t.health === 'down' ? 'Down' : 'Unknown') },
    { id: 'host', header: 'Host status', width: 130, sortValue: (t) => HEALTH_ORDER.indexOf(statusOf.get(hostOf(t.instance)) ?? 'ok'), cell: (t) => HEALTH_LABEL[statusOf.get(hostOf(t.instance)) ?? 'ok'], defaultHidden: true },
    { id: 'scrape', header: 'Last scrape', width: 120, align: 'end', sortValue: (t) => t.lastScrapeAgo, cell: (t) => <span className="whitespace-nowrap tabular-nums">{ago(t.lastScrapeAgo)}</span> },
    { id: 'took', header: 'Took', width: 90, align: 'end', sortValue: (t) => t.lastScrapeDuration, cell: (t) => <span className="whitespace-nowrap tabular-nums">{took(t.lastScrapeDuration)}</span> },
    { id: 'error', header: 'Error', sortValue: (t) => t.lastError, cell: (t) => <span className="block max-w-[28rem] truncate text-xs text-danger">{t.lastError}</span> },
  ]
  return (
    <DataTable
      aria-label="Targets"
      columns={columns}
      rows={rows}
      getRowId={(t) => `${t.job}|${t.instance}`}
      defaultSort={{ column: 'health', direction: 'ascending' }}
      onRowAction={(t) => onOpen(hostOf(t.instance))}
      virtualized={{ height: 560 }}
      minWidth={1100}
      defaultDensity="compact"
      columnMenu
      exportCsv={{ filename: 'targets.csv' }}
      summary={({ total }) => `${total.toLocaleString()} targets`}
      emptyState={<p className="py-6 text-center text-sm text-muted">No target matches these filters.</p>}
      toolbar={
        <FilterBar
          filters={[
            {
              id: 'health',
              label: 'Health',
              options: [
                { id: 'up', label: 'Up' },
                { id: 'down', label: 'Down' },
              ],
              value: health,
              onChange: (v) => set({ health: v || null }),
              anyLabel: 'Any health',
              width: 'w-36',
            },
          ]}
          isFiltered={Boolean(health)}
          onClear={() => set({ health: null })}
        />
      }
    />
  )
}
