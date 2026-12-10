import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, Link } from '@heroui/react'
import { Plus } from '@gravity-ui/icons'
import { DataTable, type DataTableColumn } from '../../../blocks/data-table/component'
import { PageHeader } from '../../../blocks/page-header/component'
import { StatsRow } from '../../../blocks/stats-row/component'
import { seriesColor } from '../../../composites/_chart/core'
import { ChartLegend } from '../../../composites/chart-legend/component'
import { Tree } from '../../../composites/tree/component'
import { SERVICE_TREE } from '../../data/org'
import { services, type Service } from '../../data/telemetry'
import { ServiceState } from '../../blocks/ObsBits'
import { AppLayout } from '../../layout/AppLayout'

const TEAMS = [...new Set(services.map((s) => s.owner))]
const fmt = new Intl.NumberFormat('en-US')

/** Service catalog: every service with its owner, health and version; browse by team in a tree, see who carries the traffic. */
export function ServiceCatalog() {
  const navigate = useNavigate()
  const [picked, setPicked] = useState<string | null>(null)
  const rows = useMemo(() => {
    if (!picked) return services
    if (picked.startsWith('team:')) return services.filter((s) => s.owner === picked.slice(5))
    return services.filter((s) => s.id === picked)
  }, [picked])

  const traffic = TEAMS.map((t, i) => ({ id: t, name: t, color: seriesColor(i), rps: services.filter((s) => s.owner === t).reduce((a, s) => a + s.rps, 0) }))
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
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-default" aria-hidden>
                {traffic.map((t) => (
                  <span key={t.id} style={{ width: `${(t.rps / totalRps) * 100}%`, background: t.color }} />
                ))}
              </div>
              <ChartLegend orientation="vertical" shape="square" items={traffic.map((t) => ({ id: t.id, name: t.name, color: t.color, value: `${Math.round((t.rps / totalRps) * 100)}%` }))} />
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
        />
        </div>
      </div>
    </AppLayout>
  )
}
