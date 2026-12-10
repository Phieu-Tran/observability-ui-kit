import { useMemo, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button, Card, Chip, Meter, Switch, ToggleButton, ToggleButtonGroup, toast } from '@heroui/react'
import { BellSlash, ChartLine, Database, Display, HardDrive, Server, SquareChartBar } from '@gravity-ui/icons'
import { EntityDrawer } from '../../../blocks/entity-drawer/component'
import { PageHeader } from '../../../blocks/page-header/component'
import { CategoryBar, type CategoryTone } from '../../../composites/category-bar/component'
import { DescriptionList } from '../../../composites/description-list/component'
import { Signal } from '../../../composites/signal/component'
import { Sparkline } from '../../../composites/sparkline/component'
import { StatusDot, type StatusKind } from '../../../composites/status-dot/component'
import { HEALTH_LABEL, HEALTH_ORDER, Honeycomb, type HealthStatus } from '../../../domains/observability/honeycomb/component'
import { HostNavigator, type HostNavNode } from '../../../domains/observability/host-navigator/component'
import { HOST_DETAIL, infraHosts, SITES, type HostKind, type InfraHost } from '../../data/infra'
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

// Sites → kind → hosts, for the navigator.
const TREE: HostNavNode[] = SITES.map((site) => ({
  id: `site:${site}`,
  label: site,
  children: KINDS.filter((k) => infraHosts.some((h) => h.site === site && h.kind === k)).map((k) => ({
    id: `kind:${site}:${k}`,
    label: k,
    icon: KIND_ICON[k],
    children: infraHosts.filter((h) => h.site === site && h.kind === k).map((h) => ({ id: h.id, label: h.id, status: h.status })),
  })),
}))

function inScope(h: InfraHost, scope: string | null) {
  if (!scope) return true
  if (scope.startsWith('site:')) return h.site === scope.slice(5)
  if (scope.startsWith('kind:')) {
    const [, site, kind] = scope.split(':')
    return h.site === site && h.kind === kind
  }
  return h.id === scope
}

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

/** Hosts across sites (VMs, Kubernetes nodes, databases, network, storage): a status tree, a honeycomb, top-N lists and a host panel. */
export function Hosts() {
  const [params, setParams] = useSearchParams()
  const scope = params.get('scope')
  const problemsOnly = params.get('problems') === '1'
  const openId = params.get('host')
  const tab = params.get('tab') ?? 'overview'
  const set = (patch: Record<string, string | null>) =>
    setParams((p) => {
      const n = new URLSearchParams(p)
      Object.entries(patch).forEach(([k, v]) => (v === null ? n.delete(k) : n.set(k, v)))
      return n
    })

  const list = useMemo(() => infraHosts.filter((h) => inScope(h, scope) && (!problemsOnly || h.status !== 'ok')), [scope, problemsOnly])
  const host = infraHosts.find((h) => h.id === openId)
  const problems = infraHosts.filter((h) => h.status === 'critical' || h.status === 'warning' || h.status === 'unknown').length
  const openHost = (id: string) => set({ host: id, tab: null })
  const view = params.get('view') ?? 'hosts'
  const up = useInstant(UP)
  const navigate = useNavigate()

  return (
    <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Hosts' }]}>
      <PageHeader
        pretitle="Infrastructure"
        title="Hosts"
        description={`${infraHosts.length} hosts in ${SITES.length} sites · ${problems} need attention`}
        actions={
          <Switch isSelected={problemsOnly} onChange={(v) => set({ problems: v ? '1' : null })}>
            <Switch.Content>
              <Switch.Control>
                <Switch.Thumb />
              </Switch.Control>
              Problems only
            </Switch.Content>
          </Switch>
        }
      >
        {/* Host first; the service view lists every Postgres, Redis… across hosts in one table. */}
        <ToggleButtonGroup aria-label="View" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[view]} onSelectionChange={(k) => set({ view: String([...k][0]) === 'hosts' ? null : String([...k][0]) })} className="self-start">
          <ToggleButton id="hosts">
            <Server />
            By host
          </ToggleButton>
          <ToggleButton id="services">
            <ToggleButtonGroup.Separator />
            <Database />
            By service
          </ToggleButton>
        </ToggleButtonGroup>
      </PageHeader>

      {view === 'services' ? (
        <ServiceView roles={ROLES} problemsOnly={problemsOnly} mode={params.get('show') === 'coverage' ? 'coverage' : 'list'} onModeChange={(m) => set({ show: m === 'coverage' ? 'coverage' : null })} />
      ) : (
      <div className="grid items-start gap-4 lg:grid-cols-[17rem_1fr]">
        <Card className="order-2 lg:order-1">
          <Card.Header>
            <Card.Title>Sites</Card.Title>
            <Card.Description>{scope ? 'Select again to show every host' : 'Pick a site, a kind or a host'}</Card.Description>
          </Card.Header>
          <Card.Content>
            <HostNavigator
              aria-label="Hosts by site"
              items={TREE}
              selectedId={scope}
              onSelect={(id) => (id && !id.includes(':') ? openHost(id) : set({ scope: id }))}
              problemsOnly={problemsOnly}
              okTone={PAL.okTone}
              defaultExpandedKeys={TREE.map((n) => n.id)}
            />
          </Card.Content>
        </Card>

        <div className="order-1 flex min-w-0 flex-col gap-4 lg:order-2">
          <Card>
            <Card.Header>
              <Card.Title>Fleet</Card.Title>
              <Card.Description>
                {list.length} hosts{scope ? ` in ${scope.split(':').slice(1).join(' · ')}` : ''} · worst first
              </Card.Description>
            </Card.Header>
            <Card.Content className="flex flex-col gap-5">
              <CategoryBar
                aria-label="Hosts by status"
                show="value"
                size="sm"
                segments={HEALTH_ORDER.map((s) => ({
                  id: s,
                  label: HEALTH_LABEL[s],
                  value: list.filter((h) => h.status === s).length,
                  tone: (s === 'critical' ? 'danger' : s === 'warning' ? 'warning' : s === 'ok' ? PAL.okSegment : PAL.calmSegment) as CategoryTone,
                })).filter((s) => s.value > 0)}
                legend={false}
              />
              <Honeycomb aria-label="Hosts" items={list.map((h) => ({ id: h.id, label: h.id, status: h.status, detail: HOST_DETAIL(h) }))} selectedId={openId ?? undefined} onSelect={openHost} okTone={PAL.okTone} tint={PAL.tint} />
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
        subtitle={host ? `${host.site} · ${host.os}` : undefined}
        status={host && <StatusDot status={dot(host.status)} label={HEALTH_LABEL[host.status]} size="sm" pulse={false} />}
        actions={
          host && (
            <>
              <Button size="sm" variant="secondary" onPress={() => navigate(`/observability/hosts/${host.id}`)}>
                <ChartLine />
                Open host
              </Button>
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
