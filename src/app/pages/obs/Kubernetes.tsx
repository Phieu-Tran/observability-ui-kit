import { useMemo, type Key, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button, Card, ListBox, Meter, Select, Tabs, toast } from '@heroui/react'
import { ArrowRotateRight, Box, ChartAreaStacked, Cubes3, LayoutCellsLarge, ListUl, Server } from '@gravity-ui/icons'
import { DataTable, type DataTableColumn } from '../../../blocks/data-table/component'
import { EntityDrawer } from '../../../blocks/entity-drawer/component'
import { PageHeader } from '../../../blocks/page-header/component'
import { CategoryBar, type CategorySegment } from '../../../composites/category-bar/component'
import { CodeBlock } from '../../../composites/code-block/component'
import { DescriptionList } from '../../../composites/description-list/component'
import { StatusDot, type StatusKind } from '../../../composites/status-dot/component'
import { LogViewer } from '../../../domains/observability/log-viewer/component'
import { ResourceTimeline } from '../../../domains/observability/resource-timeline/component'
import { CLUSTERS, podTimeline, TIMELINE_MARKERS, k8sEvents, k8sNodeList, NAMESPACES, podLogs, pods, podYaml, workloads, type K8sEvent, type K8sNode, type Pod, type PodPhase, type Workload } from '../../data/infra'
import { NOW } from '../../data/seed'
import { AppLayout } from '../../layout/AppLayout'
import { meterColor, PAL } from '../../palette'

// Normal states use the accent, problems danger / warning, finished work stays grey (see src/app/palette.ts).
const PHASE: Record<PodPhase, { dot: StatusKind; tone: CategorySegment['tone'] }> = {
  Running: { dot: PAL.okDot, tone: PAL.okSegment },
  Succeeded: { dot: PAL.calmDot, tone: PAL.calmSegment },
  Pending: { dot: 'warning', tone: 'warning' },
  CrashLoopBackOff: { dot: 'error', tone: 'danger' },
  Failed: { dot: 'error', tone: 'danger' },
}
const PHASES: PodPhase[] = ['Running', 'Pending', 'CrashLoopBackOff', 'Failed', 'Succeeded']
/** Sort order for tables: problems first. */
const SEVERITY: PodPhase[] = ['CrashLoopBackOff', 'Failed', 'Pending', 'Running', 'Succeeded']

const age = (min: number) => (min < 60 ? `${min}m` : min < 60 * 48 ? `${Math.round(min / 60)}h` : `${Math.round(min / 1440)}d`)
const Mono = ({ children }: { children: ReactNode }) => <span className="font-mono text-[13px] whitespace-nowrap">{children}</span>

function Phase({ p }: { p: PodPhase }) {
  return <StatusDot status={PHASE[p].dot} label={p} size="sm" pulse={false} />
}

function Gauge({ label, value }: { label: string; value: number }) {
  return (
    <Meter aria-label={label} size="sm" value={value} color={meterColor(value, 75, 90)} className="w-28">
      <Meter.Output className="text-xs tabular-nums" />
      <Meter.Track>
        <Meter.Fill />
      </Meter.Track>
    </Meter>
  )
}

function EventList({ events }: { events: K8sEvent[] }) {
  if (!events.length) return <p className="text-sm text-muted">No events in the last hour.</p>
  return (
    <ul className="flex flex-col divide-y divide-separator" aria-label="Events">
      {events.map((e) => (
        <li key={e.id} className="flex items-start gap-3 py-2.5">
          <StatusDot status={e.type === 'Warning' ? 'warning' : PAL.calmDot} label={null} size="sm" className="mt-1.5" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-sm">
              <span className="font-medium">{e.reason}</span> <span className="font-mono text-xs text-muted">{e.object}</span>
            </span>
            <span className="text-sm text-muted">{e.message}</span>
          </span>
          <span className="shrink-0 text-xs text-muted tabular-nums">
            {e.count > 1 ? `×${e.count} · ` : ''}
            {age(Math.max(1, Math.round((NOW.getTime() - e.at.getTime()) / 60000)))} ago
          </span>
        </li>
      ))}
    </ul>
  )
}

/** Kubernetes: cluster and namespace switch, pod phases and capacity, then workloads, pods, nodes and events; any row opens the shared detail drawer. */
export function Kubernetes() {
  const [params, setParams] = useSearchParams()
  const cluster = params.get('cluster') ?? CLUSTERS[0].id
  const ns = params.get('ns') ?? 'all'
  const view = params.get('view') ?? 'pods'
  const open = params.get('open') // "pod:<name>" | "node:<name>" | "workload:<name>"
  const tab = params.get('tab') ?? undefined
  const set = (patch: Record<string, string | null>) =>
    setParams((p) => {
      const n = new URLSearchParams(p)
      Object.entries(patch).forEach(([k, v]) => (v === null ? n.delete(k) : n.set(k, v)))
      return n
    })

  const inNs = <T extends { namespace: string }>(list: T[]) => (ns === 'all' ? list : list.filter((x) => x.namespace === ns))
  const podList = useMemo(() => inNs(pods), [ns]) // eslint-disable-line react-hooks/exhaustive-deps
  const wlList = useMemo(() => inNs(workloads), [ns]) // eslint-disable-line react-hooks/exhaustive-deps
  const events = useMemo(() => inNs(k8sEvents), [ns]) // eslint-disable-line react-hooks/exhaustive-deps

  const phaseSegments: CategorySegment[] = PHASES.map((p) => ({ id: p, label: p === 'CrashLoopBackOff' ? 'Crash looping' : p, value: podList.filter((x) => x.phase === p).length, tone: PHASE[p].tone }))
  const nodesReady = k8sNodeList.filter((n) => n.status !== 'NotReady').length
  const cpuReq = Math.round(k8sNodeList.reduce((a, n) => a + n.cpuReq, 0) / k8sNodeList.length)
  const memReq = Math.round(k8sNodeList.reduce((a, n) => a + n.memReq, 0) / k8sNodeList.length)
  const clusterInfo = CLUSTERS.find((c) => c.id === cluster) ?? CLUSTERS[0]

  const podColumns: DataTableColumn<Pod>[] = [
    { id: 'name', header: 'Pod', isRowHeader: true, sortValue: (p) => p.name, cell: (p) => <Mono>{p.name}</Mono> },
    { id: 'phase', header: 'Status', sortValue: (p) => SEVERITY.indexOf(p.phase), cell: (p) => <Phase p={p.phase} /> },
    { id: 'restarts', header: 'Restarts', align: 'end', sortValue: (p) => p.restarts, cell: (p) => <span className={`tabular-nums ${p.restarts > 5 ? 'font-medium text-danger' : ''}`}>{p.restarts}</span> },
    { id: 'ns', header: 'Namespace', sortValue: (p) => p.namespace, cell: (p) => p.namespace },
    { id: 'node', header: 'Node', sortValue: (p) => p.node, cell: (p) => (p.node ? <Mono>{p.node}</Mono> : <span className="text-muted">unscheduled</span>) },
    { id: 'cpu', header: 'CPU', align: 'end', sortValue: (p) => p.cpu, cell: (p) => <span className="tabular-nums">{p.cpu ? `${p.cpu}m` : '–'}</span> },
    { id: 'mem', header: 'Memory', align: 'end', sortValue: (p) => p.mem, cell: (p) => <span className="tabular-nums">{p.mem ? `${p.mem} Mi` : '–'}</span> },
    { id: 'age', header: 'Age', align: 'end', sortValue: (p) => p.ageMin, cell: (p) => <span className="tabular-nums text-muted">{age(p.ageMin)}</span> },
  ]
  const wlColumns: DataTableColumn<Workload>[] = [
    { id: 'name', header: 'Workload', isRowHeader: true, sortValue: (w) => w.name, cell: (w) => <Mono>{w.name}</Mono> },
    { id: 'kind', header: 'Kind', sortValue: (w) => w.kind, cell: (w) => <span className="text-muted">{w.kind}</span> },
    { id: 'ns', header: 'Namespace', sortValue: (w) => w.namespace, cell: (w) => w.namespace },
    {
      id: 'ready',
      header: 'Ready',
      sortValue: (w) => readyOf(w) / w.desired,
      cell: (w) => {
        const r = readyOf(w)
        const ok = r === w.desired || w.kind === 'CronJob'
        return <StatusDot status={ok ? PAL.okDot : r === 0 ? 'error' : 'warning'} label={<span className="tabular-nums">{w.kind === 'CronJob' ? 'last run ok' : `${r}/${w.desired}`}</span>} size="sm" />
      },
    },
    { id: 'image', header: 'Image', sortValue: (w) => w.image, cell: (w) => <span className="font-mono text-xs text-muted">{w.image}</span> },
    { id: 'age', header: 'Age', align: 'end', sortValue: (w) => w.ageDays, cell: (w) => <span className="tabular-nums text-muted">{w.ageDays}d</span> },
  ]
  const nodeColumns: DataTableColumn<K8sNode>[] = [
    { id: 'name', header: 'Node', isRowHeader: true, sortValue: (n) => n.name, cell: (n) => <Mono>{n.name}</Mono> },
    { id: 'status', header: 'Status', sortValue: (n) => n.status, cell: (n) => <StatusDot status={n.status === 'NotReady' ? 'error' : n.status === 'Ready' ? PAL.okDot : 'warning'} label={n.status} size="sm" /> },
    { id: 'cpu', header: 'CPU requests', sortValue: (n) => n.cpuReq, cell: (n) => <Gauge label={`${n.name} CPU requests`} value={n.cpuReq} /> },
    { id: 'mem', header: 'Memory requests', sortValue: (n) => n.memReq, cell: (n) => <Gauge label={`${n.name} memory requests`} value={n.memReq} /> },
    { id: 'pods', header: 'Pods', align: 'end', sortValue: (n) => n.pods, cell: (n) => <span className="tabular-nums">{n.pods}</span> },
    { id: 'zone', header: 'Zone', sortValue: (n) => n.zone, cell: (n) => <span className="text-muted">{n.zone}</span> },
  ]

  // ---- the shared drawer: one frame, a renderer per kind
  const [openKind, openName] = open?.split(':') ?? []
  const drawer = (() => {
    if (openKind === 'pod') {
      const p = pods.find((x) => x.name === openName)
      if (!p) return null
      const crash = p.phase === 'CrashLoopBackOff'
      return {
        kind: 'Pod',
        icon: <Box />,
        title: p.name,
        subtitle: `${p.namespace} · ${p.node ? `on ${p.node}` : 'not scheduled'}`,
        status: <Phase p={p.phase} />,
        actions: (
          <>
            <Button size="sm" variant="secondary" onPress={() => set({ tab: 'logs' })}>
              <ListUl />
              Logs
            </Button>
            <Button size="sm" variant="tertiary" onPress={() => toast(`Restart requested for ${p.name} (demo)`)}>
              <ArrowRotateRight />
              Restart
            </Button>
          </>
        ),
        tabs: [
          {
            id: 'overview',
            label: 'Overview',
            content: (
              <div className="flex flex-col gap-6">
                <section aria-labelledby="ph" className="flex flex-col gap-3">
                  <h3 id="ph" className="text-sm font-medium">
                    Last hour
                  </h3>
                  <CategoryBar
                    aria-label="Pod phase in the last hour"
                    show="value"
                    formatValue={(v) => `${v} min`}
                    segments={
                      crash
                        ? [
                            { id: 'pending', label: 'Pending', value: 1, tone: 'warning' },
                            { id: 'running', label: 'Running', value: 18, tone: PAL.okSegment },
                            { id: 'crash', label: 'Crash looping', value: 41, tone: 'danger' },
                          ]
                        : p.phase === 'Pending'
                          ? [
                              { id: 'none', label: 'Not created', value: 54, tone: 'neutral' },
                              { id: 'pending', label: 'Pending', value: 6, tone: 'warning' },
                            ]
                          : [{ id: 'running', label: 'Running', value: 60, tone: PAL.okSegment }]
                    }
                  />
                </section>
                <DescriptionList
                  columns={2}
                  size="sm"
                  items={[
                    { label: 'Workload', value: <Mono>{p.workload}</Mono> },
                    { label: 'Namespace', value: p.namespace },
                    { label: 'Node', value: p.node ? <Mono>{p.node}</Mono> : 'Not scheduled' },
                    { label: 'Restarts', value: <span className={crash ? 'font-medium text-danger' : ''}>{p.restarts}</span> },
                    { label: 'CPU', value: p.cpu ? `${p.cpu}m of 1000m` : '–' },
                    { label: 'Memory', value: p.mem ? `${p.mem} Mi of 1 Gi` : '–' },
                    { label: 'Image', value: <span className="font-mono text-xs">{p.image}</span>, span: 2 },
                  ]}
                />
                {crash && (
                  <p className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger-soft-foreground">
                    The container exits a few seconds after start: <span className="font-mono">connection refused</span> on <span className="font-mono">sgp-pg-02:5432</span>. That database host is down.
                  </p>
                )}
              </div>
            ),
          },
          { id: 'logs', label: 'Logs', content: <LogViewer lines={podLogs(p)} aria-label={`Logs of ${p.name}`} maxHeight={420} /> },
          { id: 'events', label: 'Events', count: k8sEvents.filter((e) => e.object === p.name).length, content: <EventList events={k8sEvents.filter((e) => e.object === p.name || e.object === p.workload)} /> },
          { id: 'yaml', label: 'YAML', content: <CodeBlock code={podYaml(p)} language="yaml" showLineNumbers /> },
        ],
      }
    }
    if (openKind === 'node') {
      const n = k8sNodeList.find((x) => x.name === openName)
      if (!n) return null
      const onNode = pods.filter((p) => p.node === n.name)
      return {
        kind: 'Node',
        icon: <Server />,
        title: n.name,
        subtitle: `${n.zone} · kubelet ${n.version}`,
        status: <StatusDot status={n.status === 'NotReady' ? 'error' : n.status === 'Ready' ? PAL.okDot : 'warning'} label={n.status} size="sm" />,
        tabs: [
          {
            id: 'overview',
            label: 'Overview',
            content: (
              <DescriptionList
                columns={1}
                size="sm"
                items={[
                  { label: 'CPU requests', value: <Gauge label="CPU requests" value={n.cpuReq} /> },
                  { label: 'Memory requests', value: <Gauge label="Memory requests" value={n.memReq} /> },
                  { label: 'Pods', value: `${n.pods} of 110` },
                  { label: 'Zone', value: n.zone },
                ]}
              />
            ),
          },
          {
            id: 'pods',
            label: 'Pods',
            count: onNode.length,
            content: (
              <ul className="flex flex-col divide-y divide-separator" aria-label={`Pods on ${n.name}`}>
                {onNode.map((p) => (
                  <li key={p.name} className="flex items-center justify-between gap-3 py-2">
                    <Mono>{p.name}</Mono>
                    <Phase p={p.phase} />
                  </li>
                ))}
              </ul>
            ),
          },
          { id: 'events', label: 'Events', content: <EventList events={k8sEvents.filter((e) => e.object === n.name)} /> },
        ],
      }
    }
    if (openKind === 'workload') {
      const w = workloads.find((x) => x.name === openName)
      if (!w) return null
      const mine = pods.filter((p) => p.workload === w.name)
      return {
        kind: w.kind,
        icon: <Cubes3 />,
        title: w.name,
        subtitle: `${w.namespace} · ${w.image}`,
        status: <StatusDot status={readyOf(w) === w.desired ? PAL.okDot : 'warning'} label={`${readyOf(w)}/${w.desired} ready`} size="sm" />,
        tabs: [
          {
            id: 'pods',
            label: 'Pods',
            count: mine.length,
            content: (
              <ul className="flex flex-col divide-y divide-separator" aria-label={`Pods of ${w.name}`}>
                {mine.map((p) => (
                  <li key={p.name}>
                    <button type="button" className="flex w-full items-center justify-between gap-3 rounded-lg px-1 py-2 text-start hover:bg-default" onClick={() => set({ open: `pod:${p.name}`, tab: null })}>
                      <Mono>{p.name}</Mono>
                      <Phase p={p.phase} />
                    </button>
                  </li>
                ))}
              </ul>
            ),
          },
          { id: 'events', label: 'Events', content: <EventList events={k8sEvents.filter((e) => e.object.startsWith(w.name))} /> },
        ],
      }
    }
    return null
  })()

  const counts = { workloads: wlList.length, pods: podList.length, timeline: undefined, nodes: k8sNodeList.length, events: events.length }
  // Problems first, then a sample of healthy pods, so the timeline stays readable.
  const timelinePods = [...podList].sort((a, b) => SEVERITY.indexOf(a.phase) - SEVERITY.indexOf(b.phase)).slice(0, 14)

  return (
    <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Kubernetes' }]}>
      <PageHeader
        pretitle="Infrastructure"
        title="Kubernetes"
        description={`${clusterInfo.label} · ${clusterInfo.version} · ${clusterInfo.region}`}
        actions={
          <>
            <Select aria-label="Cluster" className="w-36" value={cluster} onChange={(k: Key | null) => set({ cluster: String(k) })}>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {CLUSTERS.map((c) => (
                    <ListBox.Item key={c.id} id={c.id} textValue={c.label}>
                      {c.label}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>
            <Select aria-label="Namespace" className="w-44" value={ns} onChange={(k: Key | null) => set({ ns: String(k) === 'all' ? null : String(k) })}>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {['all', ...NAMESPACES].map((n) => (
                    <ListBox.Item key={n} id={n} textValue={n === 'all' ? 'All namespaces' : n}>
                      {n === 'all' ? 'All namespaces' : n}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr_1fr]">
        <Card>
          <Card.Header>
            <Card.Title>Pods</Card.Title>
            <Card.Description>
              <span className="font-mono text-2xl font-semibold text-foreground tabular-nums">{podList.length}</span> in {ns === 'all' ? 'all namespaces' : ns}
            </Card.Description>
          </Card.Header>
          <Card.Content>
            <CategoryBar aria-label="Pods by phase" segments={phaseSegments} show="value" />
          </Card.Content>
        </Card>
        <Card>
          <Card.Header>
            <Card.Title>Nodes</Card.Title>
            <Card.Description>
              <span className="font-mono text-2xl font-semibold text-foreground tabular-nums">
                {nodesReady}/{k8sNodeList.length}
              </span>{' '}
              ready
            </Card.Description>
          </Card.Header>
          <Card.Content>
            <CategoryBar
              aria-label="Nodes by status"
              show="value"
              segments={[
                { id: 'ready', label: 'Ready', value: k8sNodeList.filter((n) => n.status === 'Ready').length, tone: PAL.okSegment },
                { id: 'cordoned', label: 'Cordoned', value: k8sNodeList.filter((n) => n.status === 'Ready, cordoned').length, tone: 'warning' },
                { id: 'notready', label: 'Not ready', value: k8sNodeList.length - nodesReady, tone: 'danger' },
              ]}
            />
          </Card.Content>
        </Card>
        <Card>
          <Card.Header>
            <Card.Title>Capacity</Card.Title>
            <Card.Description>Requests vs allocatable</Card.Description>
          </Card.Header>
          <Card.Content className="flex flex-col gap-3">
            {[
              ['CPU', cpuReq],
              ['Memory', memReq],
            ].map(([l, v]) => (
              <Meter key={l} aria-label={`${l} requests`} value={Number(v)} size="sm" color={meterColor(Number(v), 70, 85)}>
                <div className="flex justify-between text-sm">
                  <span>{l}</span>
                  <Meter.Output className="tabular-nums" />
                </div>
                <Meter.Track>
                  <Meter.Fill />
                </Meter.Track>
              </Meter>
            ))}
          </Card.Content>
        </Card>
      </div>

      <Tabs selectedKey={view} onSelectionChange={(k) => set({ view: String(k) })} className="mt-6">
        <Tabs.ListContainer>
          <Tabs.List aria-label="Kubernetes resources">
            {(
              [
                ['workloads', 'Workloads', <LayoutCellsLarge key="i" />],
                ['pods', 'Pods', <Box key="i" />],
                ['nodes', 'Nodes', <Server key="i" />],
                ['timeline', 'Timeline', <ChartAreaStacked key="i" />],
                ['events', 'Events', <ListUl key="i" />],
              ] as const
            ).map(([id, label, icon]) => (
              <Tabs.Tab key={id} id={id}>
                <span className="flex items-center gap-1.5 [&>svg]:size-4">
                  {icon}
                  {label}
                  <span className="text-xs text-muted tabular-nums">{counts[id]}</span>
                </span>
                <Tabs.Indicator />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.ListContainer>
        <Tabs.Panel id="workloads" className="px-0 pt-4">
          <DataTable aria-label="Workloads" columns={wlColumns} rows={wlList} getRowId={(w) => w.name} getRowLabel={(w) => w.name} minWidth={760} onRowAction={(w) => set({ open: `workload:${w.name}`, tab: null })} />
        </Tabs.Panel>
        <Tabs.Panel id="pods" className="px-0 pt-4">
          <DataTable
            aria-label="Pods"
            columns={podColumns}
            rows={podList}
            getRowId={(p) => p.name}
            getRowLabel={(p) => p.name}
            defaultSort={{ column: 'phase', direction: 'ascending' }}
            pageSize={12}
            minWidth={860}
            onRowAction={(p) => set({ open: `pod:${p.name}`, tab: null })}
          />
        </Tabs.Panel>
        <Tabs.Panel id="nodes" className="px-0 pt-4">
          <DataTable aria-label="Nodes" columns={nodeColumns} rows={k8sNodeList} getRowId={(n) => n.name} getRowLabel={(n) => n.name} minWidth={760} onRowAction={(n) => set({ open: `node:${n.name}`, tab: null })} />
        </Tabs.Panel>
        <Tabs.Panel id="timeline" className="px-0 pt-4">
          <Card>
            <Card.Header>
              <Card.Title>Last hour</Card.Title>
              <Card.Description>What each pod did, problems first · select a pod to open it</Card.Description>
            </Card.Header>
            <Card.Content>
              <ResourceTimeline
                aria-label="Pods over the last hour"
                lanes={podTimeline(timelinePods)}
                range={[-60, 0]}
                formatTime={(t) => (t >= 0 ? 'now' : `${Math.round(-t)} min ago`)}
                markers={TIMELINE_MARKERS}
                onSelect={(id) => set({ open: `pod:${id}`, tab: null })}
              />
            </Card.Content>
          </Card>
        </Tabs.Panel>
        <Tabs.Panel id="events" className="px-0 pt-4">
          <Card>
            <Card.Content>
              <EventList events={events} />
            </Card.Content>
          </Card>
        </Tabs.Panel>
      </Tabs>

      <EntityDrawer
        isOpen={Boolean(drawer)}
        onOpenChange={(o) => !o && set({ open: null, tab: null })}
        kind={drawer?.kind ?? ''}
        icon={drawer?.icon}
        title={drawer?.title ?? ''}
        subtitle={drawer?.subtitle}
        status={drawer?.status}
        actions={drawer && 'actions' in drawer ? drawer.actions : undefined}
        tabs={drawer?.tabs}
        selectedTab={tab ?? drawer?.tabs[0].id}
        onTabChange={(t) => set({ tab: t })}
      />
    </AppLayout>
  )
}

function readyOf(w: Workload) {
  return pods.filter((p) => p.workload === w.name && p.ready).length
}
