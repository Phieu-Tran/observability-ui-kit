import type { ReactNode } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { Chip, Link, Tabs } from '@heroui/react'
import { PageHeader } from '../../../blocks/page-header/component'
import { Result } from '../../../composites/result/component'
import { StatusDot } from '../../../composites/status-dot/component'
import { HEALTH_LABEL } from '../../../domains/observability/honeycomb/component'
import { QueryInspector } from '../../../domains/observability/query-inspector/component'
import { TimeRangePicker } from '../../blocks/TimeRangePicker'
import { PROBES, servicesOn, TECH, UP } from '../../data/exporters'
import { infraHosts } from '../../data/infra'
import { useInstant } from '../../data/prom'
import type { TimeRange } from '../../data/telemetry'
import { useAccess } from '../../data/access'
import { SessionTable } from '../audit/SessionTable'
import { AppLayout } from '../../layout/AppLayout'
import { PAL } from '../../palette'
import { HostChecks, HostLogs, ServicePanels } from './host/panels'
import { ServiceLogo } from '../../../domains/observability/service-logo/component'

const DOT = { critical: 'error', warning: 'warning', ok: PAL.okDot, maintenance: PAL.calmDot, unknown: PAL.calmDot } as const

/** Who was on this host: SSH and database sessions, live ones first. */
function HostAccess({ host }: { host: string }) {
  const { sessions } = useAccess()
  const here = sessions.filter((s) => s.target?.hostId === host)
  const live = here.filter((s) => !s.endedAt).length
  return (
    <SessionTable
      aria-label={`Sessions on ${host}`}
      mode="infra"
      sessions={here}
      pageSize={10}
      toolbar={
        <div className="flex w-full flex-wrap items-center justify-between gap-2 text-sm">
          <span className="text-muted">
            {live} open now · {here.length} in the last two weeks
          </span>
          <Link href="/audit?tab=sessions&kind=infra" className="text-sm">
            All sessions
          </Link>
        </div>
      }
    />
  )
}

/**
 * One host, with a tab for every service Prometheus finds on it (from `up`): the OS (node or windows exporter), then
 * PostgreSQL, Redis, MongoDB, Kafka, Elasticsearch, Graylog as they are present, the checks that point at it, and its logs.
 */
export function HostDetail() {
  const { id = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const range = (params.get('range') as TimeRange) ?? '1h'
  const host = infraHosts.find((h) => h.id === id)
  const up = useInstant(UP)
  const services = servicesOn(up.data, id)
  const checks = PROBES.filter((p) => p.host === id)
  const reached = useAccess().sessions.some((s) => s.target?.hostId === id)
  const set = (k: string, v: string) =>
    setParams((p) => {
      const n = new URLSearchParams(p)
      n.set(k, v)
      return n
    })

  if (!host) {
    return (
      <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Hosts', to: '/observability/hosts' }, { label: 'Not found' }]}>
        <Result status="404" title="Host not found" description={`No host called ${id} in the inventory.`} actions={<Link href="/observability/hosts">All hosts</Link>} />
      </AppLayout>
    )
  }

  const tabs: { id: string; label: string; icon?: ReactNode; content: ReactNode }[] = [
    ...services.map((svc) => ({
      id: svc.tech,
      label: svc.tech === 'node' || svc.tech === 'windows' ? 'System' : TECH[svc.tech].label,
      icon: <ServiceLogo name={svc.tech} size="sm" />,
      content: <ServicePanels tech={svc.tech} instance={svc.instance} up={svc.up} range={range} />,
    })),
    ...(checks.length ? [{ id: 'checks', label: `Checks`, content: <HostChecks host={id} /> }] : []),
    // Switches and other hosts nobody signs in to have no sessions, so no tab.
    ...(reached ? [{ id: 'access', label: 'Access', content: <HostAccess host={id} /> }] : []),
    { id: 'logs', label: 'Logs', content: <HostLogs host={id} problems={host.problems} /> },
  ]
  const tab = params.get('tab') && tabs.some((t) => t.id === params.get('tab')) ? params.get('tab')! : tabs[0].id

  return (
    <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Hosts', to: '/observability/hosts' }, { label: host.id }]}>
      <PageHeader
        pretitle={`${host.kind} · ${host.site}`}
        title={<span className="font-mono">{host.id}</span>}
        description={host.os}
        actions={<TimeRangePicker value={range} onChange={(r) => set('range', r)} />}
      >
        <div className="flex flex-wrap items-center gap-2">
          <StatusDot status={DOT[host.status]} label={HEALTH_LABEL[host.status]} variant="badge" size="sm" pulse={false} />
          {services.map((svc) => (
            <Chip key={svc.tech} size="sm" variant={svc.up ? 'soft' : 'secondary'} color={svc.up ? 'default' : 'danger'}>
              <ServiceLogo name={svc.tech} size="sm" />
              {TECH[svc.tech].label}
              {!svc.up && ' · down'}
            </Chip>
          ))}
          {!services.length && <span className="text-sm text-muted">No exporter on this host: only the checks below watch it.</span>}
          <QueryInspector query={`up{instance=~"${host.id}:.*"}`} help="Services are discovered from the scrape targets on this host." source={up.source} label="How services are found" />
        </div>
        {host.problems.length > 0 && (
          <ul className={`flex flex-col gap-1 rounded-xl px-3 py-2 text-sm ${host.status === 'critical' ? 'bg-danger-soft text-danger-soft-foreground' : 'bg-warning-soft text-warning-soft-foreground'}`} aria-label="Problems">
            {host.problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}
      </PageHeader>

      <Tabs selectedKey={tab} onSelectionChange={(k) => set('tab', String(k))}>
        <Tabs.ListContainer>
          <Tabs.List aria-label={`Services on ${host.id}`}>
            {tabs.map((t) => (
              <Tabs.Tab key={t.id} id={t.id}>
                <span className="flex items-center gap-1.5">
                  {t.icon}
                  {t.label}
                </span>
                <Tabs.Indicator />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.ListContainer>
        {tabs.map((t) => (
          <Tabs.Panel key={t.id} id={t.id} className="px-0 pt-4">
            {t.content}
          </Tabs.Panel>
        ))}
      </Tabs>
    </AppLayout>
  )
}

