import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button, Card, Link } from '@heroui/react'
import { Layers, ListUl, Plus } from '@gravity-ui/icons'
import { DataTable, type DataTableColumn } from '../../../blocks/data-table/component'
import { EntityDrawer } from '../../../blocks/entity-drawer/component'
import { DescriptionList } from '../../../composites/description-list/component'
import { ServiceMap } from '../../../domains/observability/service-map/component'
import { MAP_EDGES, MAP_NODES } from '../../data/infra'
import { PageHeader } from '../../../blocks/page-header/component'
import { StatsRow } from '../../../blocks/stats-row/component'
import { CategoryBar } from '../../../composites/category-bar/component'
import { Tree } from '../../../composites/tree/component'
import { SERVICE_TREE } from '../../data/org'
import { services, type Service } from '../../data/telemetry'
import { ServiceState } from '../../blocks/ObsBits'
import { StatusDot } from '../../../composites/status-dot/component'
import { AppLayout } from '../../layout/AppLayout'

const TEAMS = [...new Set(services.map((s) => s.owner))]
const fmt = new Intl.NumberFormat('en-US')

/** Service catalog: every service with its owner, health and version; browse by team in a tree, see who carries the traffic. */
export function ServiceCatalog() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const openId = params.get('service')
  const open = (id: string | null) =>
    setParams((p) => {
      const n = new URLSearchParams(p)
      if (id) n.set('service', id)
      else n.delete('service')
      return n
    })
  const [picked, setPicked] = useState<string | null>(null)
  const rows = useMemo(() => {
    if (!picked) return services
    if (picked.startsWith('team:')) return services.filter((s) => s.owner === picked.slice(5))
    return services.filter((s) => s.id === picked)
  }, [picked])

  const traffic = TEAMS.map((t) => ({ id: t, name: t, rps: services.filter((s) => s.owner === t).reduce((a, s) => a + s.rps, 0) }))
  const totalRps = traffic.reduce((a, t) => a + t.rps, 0)

  const columns: DataTableColumn<Service>[] = [
    {
      id: 'name',
      header: 'Service',
      isRowHeader: true,
      sortValue: (s) => s.name,
      cell: (s) => (
        <Link href={`/observability/traces?service=${s.id}`} className="font-mono text-sm">
          {s.name}
        </Link>
      ),
    },
    { id: 'owner', header: 'Owner', sortValue: (s) => s.owner, cell: (s) => s.owner },
    { id: 'status', header: 'Status', sortValue: (s) => s.status, cell: (s) => <ServiceState status={s.status} /> },
    { id: 'uptime', header: 'Uptime 90d', align: 'end', sortValue: (s) => s.uptime, cell: (s) => <span className="tabular-nums">{s.uptime.toFixed(2)}%</span> },
    { id: 'p95', header: 'p95', align: 'end', sortValue: (s) => s.p95, cell: (s) => <span className="tabular-nums">{s.p95 ? `${s.p95} ms` : '–'}</span> },
    { id: 'err', header: 'Errors', align: 'end', sortValue: (s) => s.errorRate, cell: (s) => <span className={`tabular-nums ${s.errorRate >= 1 ? 'text-danger' : ''}`}>{s.errorRate}%</span> },
    { id: 'version', header: 'Version', sortValue: (s) => s.version, cell: (s) => <span className="font-mono text-sm">{s.version}</span> },
  ]

  const down = services.filter((s) => s.status !== 'operational').length
  return (
    <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Service catalog' }]}>
      <PageHeader
        pretitle="Observability"
        title="Service catalog"
        description={`${services.length} services owned by ${TEAMS.length} teams`}
        actions={
          <Button size="sm" variant="secondary" onPress={() => navigate('/onboarding')}>
            <Plus />
            Register service
          </Button>
        }
      />
      <StatsRow
        className="mb-4"
        aria-label="Catalog summary"
        items={[
          { id: 'services', label: 'Services', value: services.length },
          { id: 'impacted', label: 'Degraded or down', value: down, caption: services.filter((s) => s.status !== 'operational').map((s) => s.name).join(', ') || 'All operational' },
          { id: 'rps', label: 'Requests / s', value: totalRps },
          { id: 'teams', label: 'Owning teams', value: TEAMS.length },
        ]}
      />
      <Card className="mb-4">
        <Card.Header>
          <Card.Title>Service map</Card.Title>
          <Card.Description>Who calls whom, by call depth · failing calls in colour, unmonitored dependencies dashed · select a node for details</Card.Description>
        </Card.Header>
        <Card.Content>
          <ServiceMap aria-label="Service map" nodes={MAP_NODES} edges={MAP_EDGES} selectedId={openId ?? undefined} onSelect={open} maxPerColumn={5} nodeWidth="auto" />
        </Card.Content>
      </Card>
      <div className="grid items-start gap-4 lg:grid-cols-[16rem_1fr]">
        {/* On phones the table comes first; the team tree and traffic follow it. */}
        <div className="order-2 flex flex-col gap-4 lg:order-1">
          <Card>
            <Card.Header>
              <Card.Title>By team</Card.Title>
              <Card.Description>{picked ? 'Select again to show all' : 'Pick a team or a service'}</Card.Description>
            </Card.Header>
            <Card.Content>
              <Tree
                aria-label="Services by team"
                items={SERVICE_TREE}
                selectionMode="single"
                defaultExpandedKeys={SERVICE_TREE.map((n) => n.id)}
                selectedKeys={new Set(picked ? [picked] : [])}
                onSelectionChange={(keys) => setPicked([...keys][0] ?? null)}
              />
            </Card.Content>
          </Card>
          <Card>
            <Card.Header>
              <Card.Title>Traffic by team</Card.Title>
              <Card.Description>Share of {fmt.format(totalRps)} requests / s</Card.Description>
            </Card.Header>
            <Card.Content className="flex flex-col gap-3">
              <CategoryBar aria-label="Requests by team" legend="vertical" segments={traffic.map((t, i) => ({ id: t.id, label: t.name, value: t.rps, slot: i }))} />
            </Card.Content>
          </Card>
        </div>
        <div className="order-1 min-w-0 lg:order-2">
        <DataTable
          aria-label="Services"
          columns={columns}
          rows={rows}
          getRowId={(s) => s.id}
          getRowLabel={(s) => s.name}
          defaultSort={{ column: 'name', direction: 'ascending' }}
          minWidth={720}
          summary={({ total }) => `${total} of ${services.length} services`}
          onRowAction={(s) => open(s.id)}
        />
        </div>
      </div>
      <ServiceDrawer id={openId} onClose={() => open(null)} />
    </AppLayout>
  )
}

/** One service, opened from the map or the table: status, golden signals, and both directions of its calls. */
function ServiceDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const node = MAP_NODES.find((n) => n.id === id)
  const svc = services.find((s) => s.id === id)
  const label = (x: string) => MAP_NODES.find((n) => n.id === x)?.label ?? x
  const calls = MAP_EDGES.filter((e) => e.from === id)
  const callers = MAP_EDGES.filter((e) => e.to === id)
  const word = { ok: 'OK', warning: 'Warning', critical: 'Critical', unknown: 'No data' } as const
  const dep = (list: typeof MAP_EDGES, key: 'from' | 'to') =>
    list.length ? (
      <ul className="flex flex-col gap-1">
        {list.map((e) => (
          <li key={e[key]} className="flex items-center justify-between gap-2 text-sm">
            <span className="font-mono text-[13px]">{label(e[key])}</span>
            {e.status && e.status !== 'ok' && <StatusDot status={e.status === 'critical' ? 'error' : 'warning'} label={e.status === 'critical' ? 'failing' : 'slow'} size="sm" />}
          </li>
        ))}
      </ul>
    ) : (
      <span className="text-sm text-muted">None</span>
    )
  return (
    <EntityDrawer
      isOpen={Boolean(node)}
      onOpenChange={(o) => !o && onClose()}
      kind={node?.instrumented === false ? 'External dependency' : svc ? 'Service' : 'Dependency'}
      icon={svc ? <Layers /> : <ListUl />}
      title={node?.label ?? ''}
      subtitle={svc ? `${svc.owner} · ${svc.version}` : node?.group}
      status={node && <StatusDot status={node.status === 'critical' ? 'error' : node.status === 'warning' ? 'warning' : node.status === 'ok' ? 'info' : 'offline'} label={node.instrumented === false ? 'Not instrumented' : word[node.status]} size="sm" pulse={false} />}
      defaultWidth={460}
    >
      <div className="flex flex-col gap-6">
        {svc && (
          <DescriptionList
            columns={2}
            size="sm"
            items={[
              { label: 'p95', value: svc.p95 ? `${svc.p95} ms` : '–' },
              { label: 'Errors', value: <span className={svc.errorRate >= 1 ? 'text-danger' : ''}>{svc.errorRate}%</span> },
              { label: 'Requests / s', value: fmt.format(svc.rps) },
              { label: 'Uptime 90d', value: `${svc.uptime.toFixed(2)}%` },
            ]}
          />
        )}
        {node?.metric && !svc && <p className="text-sm">{node.metric}</p>}
        <section aria-labelledby="calls-h" className="flex flex-col gap-2">
          <h3 id="calls-h" className="text-sm font-medium">
            Calls
          </h3>
          {dep(calls, 'to')}
        </section>
        <section aria-labelledby="callers-h" className="flex flex-col gap-2">
          <h3 id="callers-h" className="text-sm font-medium">
            Called by
          </h3>
          {dep(callers, 'from')}
        </section>
        {svc && (
          <Link href={`/observability/traces?service=${svc.id}`} className="text-sm">
            Open traces for {svc.name}
          </Link>
        )}
      </div>
    </EntityDrawer>
  )
}
