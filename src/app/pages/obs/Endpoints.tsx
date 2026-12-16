import { useSearchParams } from 'react-router-dom'
import { Button, Card, Link, Tabs } from '@heroui/react'
import { Globe, Xmark } from '@gravity-ui/icons'
import { DataTable, type DataTableColumn } from '../../../blocks/data-table/component'
import { EntityDrawer } from '../../../blocks/entity-drawer/component'
import { PageHeader } from '../../../blocks/page-header/component'
import { CategoryBar } from '../../../composites/category-bar/component'
import { DescriptionList } from '../../../composites/description-list/component'
import { GeoMap, type GeoArc, type GeoMarker } from '../../../composites/geo-map/component'
import { KpiGroup } from '../../../composites/kpi-group/component'
import { Sparkline } from '../../../composites/sparkline/component'
import { StatusDot } from '../../../composites/status-dot/component'
import { Widget } from '../../../composites/widget/component'
import { QueryInspector } from '../../../domains/observability/query-inspector/component'
import { TimeSeriesChart } from '../../../domains/observability/time-series-chart/component'
import { TimeRangePicker } from '../../blocks/TimeRangePicker'
import { BLACKBOX, HTTP_PHASES, PROBE_LOCATIONS, PROBES, type ProbeTarget } from '../../data/exporters'
import { nowSeconds, useInstant, useRange, withRange, type PromQuery } from '../../data/prom'
import { axis, type TimeRange } from '../../data/telemetry'
import { AppLayout } from '../../layout/AppLayout'
import { PAL } from '../../palette'

const KIND = { 'blackbox-http': 'HTTP', 'blackbox-tcp': 'TCP', 'blackbox-icmp': 'ICMP' } as const
/** Seconds as ms, with a decimal when it is small (TCP and ICMP answer in a few ms). */
const ms = (sec: number) => { const v = sec * 1000; return `${v < 10 ? v.toFixed(1) : Math.round(v)} ms` }
const fmtDate = (sec: number) => new Date(sec * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
/** Days left as a status: expired, within a week, within a month, fine. */
const expiryTone = (d: number) => (d <= 0 ? 'danger' : d < 7 ? 'danger' : d < 30 ? 'warning' : 'ok')

function Head({ title, query, range = '1h' as TimeRange, source }: { title: string; query: PromQuery; range?: TimeRange; source?: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-sm font-medium">{title}</h2>
      <QueryInspector query={withRange(query.promql, range)} help={query.help} source={source} label={`Query for ${title}`} />
    </div>
  )
}

/** Endpoints watched from outside (blackbox_exporter and domain_exporter): HTTP/TCP/ICMP checks, TLS certificates and domain registrations. */
export function Endpoints() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') ?? 'checks'
  const range = (params.get('range') as TimeRange) ?? '1h'
  const open = params.get('target')
  const set = (patch: Record<string, string | null>) =>
    setParams((p) => {
      const n = new URLSearchParams(p)
      Object.entries(patch).forEach(([k, v]) => (v === null ? n.delete(k) : n.set(k, v)))
      return n
    })

  const success = useInstant(BLACKBOX.success)
  const uptime = useInstant(BLACKBOX.uptime, range)
  const duration = useRange(BLACKBOX.duration, range)
  const status = useInstant(BLACKBOX.status)
  const phases = useInstant(BLACKBOX.phases)
  const certDays = useInstant(BLACKBOX.certExpiry)
  const certAt = useInstant(BLACKBOX.certExpiryAt)
  const chain = useInstant(BLACKBOX.chain)
  const tls = useInstant(BLACKBOX.tls)
  const domDays = useInstant(BLACKBOX.domainExpiry)
  const domOk = useInstant(BLACKBOX.domainProbe)

  const byLocation = useInstant(BLACKBOX.byLocation)
  const loc = PROBE_LOCATIONS.find((l) => l.id === params.get('loc'))

  const upAll = (i: string) => success.data.find((x) => x.metric.instance === i)?.value === 1
  // With a probe location picked on the map, the table shows the checks as that location sees them.
  const up = (i: string) => upAll(i) && !loc?.pathDown.includes(i)
  const series = (i: string) => duration.data.find((x) => x.metric.instance === i)?.values ?? []
  const down = PROBES.filter((p) => !upAll(p.instance)).length

  // Summary for the KPI column: global counts, average uptime and the median latency of the last probe.
  const uptimeAvg = uptime.data.length ? uptime.data.reduce((a, x) => a + x.value, 0) / uptime.data.length : null
  const lastMs = PROBES.map((p) => (series(p.instance).at(-1) ?? 0) * 1000).sort((a, b) => a - b)
  const medianMs = lastMs.length ? Math.round(lastMs[Math.floor(lastMs.length / 2)]) : null

  // Probe locations on the map: status in words, warning where a target fails only from there (a path problem).
  const SITE_OF: Record<string, string> = { sgp: 'sgp', fra: 'fra', hcm: 'hcm' }
  const markers: GeoMarker[] = PROBE_LOCATIONS.map((l) => {
    const ok = byLocation.data.find((x) => x.metric.probe_location === l.id)?.value
    if (!l.up || ok === undefined) return { id: l.id, label: l.city, lat: l.lat, lon: l.lon, tone: 'muted', status: 'Exporter not reporting' }
    const status = `${ok} of ${PROBES.length} checks OK`
    return l.pathDown.length
      ? { id: l.id, label: l.city, lat: l.lat, lon: l.lon, tone: 'warning', pulse: true, status, details: <span className="text-xs">Fails only from here: {l.pathDown.join(', ')}</span> }
      : { id: l.id, label: l.city, lat: l.lat, lon: l.lon, status }
  })
  const arcs: GeoArc[] = PROBE_LOCATIONS.flatMap((l) =>
    l.pathDown.flatMap((i) => {
      const site = SITE_OF[PROBES.find((p) => p.instance === i)?.host?.slice(0, 3) ?? '']
      return site ? [{ from: l.id, to: site, tone: 'warning' as const, dashed: true }] : []
    }),
  )

  const checkCols: DataTableColumn<ProbeTarget>[] = [
    { id: 'target', header: 'Target', isRowHeader: true, sortValue: (p) => p.instance, cell: (p) => <span className="font-mono text-[13px]">{p.instance}</span> },
    { id: 'kind', header: 'Probe', sortValue: (p) => p.job, cell: (p) => KIND[p.job] },
    { id: 'status', header: 'Status', sortValue: (p) => Number(up(p.instance)), cell: (p) => <StatusDot status={up(p.instance) ? PAL.okDot : 'error'} label={up(p.instance) ? 'up' : 'down'} size="sm" pulse={false} /> },
    {
      id: 'uptime',
      header: 'Uptime',
      align: 'end',
      sortValue: (p) => uptime.data.find((x) => x.metric.instance === p.instance)?.value ?? 0,
      cell: (p) => {
        const v = uptime.data.find((x) => x.metric.instance === p.instance)?.value ?? 0
        return <span className={`tabular-nums ${v < 0.99 ? 'text-danger' : ''}`}>{(v * 100).toFixed(2)}%</span>
      },
    },
    { id: 'trend', header: 'Latency', cell: (p) => <Sparkline data={series(p.instance)} width={96} height={24} color={up(p.instance) ? 0 : 'var(--danger)'} aria-label={`${p.instance} latency`} /> },
    { id: 'now', header: 'Now', align: 'end', sortValue: (p) => series(p.instance).at(-1) ?? 0, cell: (p) => <span className="tabular-nums">{ms(series(p.instance).at(-1) ?? 0)}</span> },
  ]

  const certs = certDays.data.map((c) => ({ instance: c.metric.instance, days: Math.floor(c.value), at: certAt.data.find((x) => x.metric.instance === c.metric.instance)?.value ?? nowSeconds(), chain: chain.data.find((x) => x.metric.instance === c.metric.instance)?.metric, tls: tls.data.find((x) => x.metric.instance === c.metric.instance)?.metric.version }))
  const domains = domDays.data.map((d) => ({ domain: d.metric.domain, days: Math.floor(d.value), ok: domOk.data.find((x) => x.metric.domain === d.metric.domain)?.value === 1 }))
  // A failed WHOIS lookup leaves the expiry unknown, not expired: it gets its own grey bucket.
  const bucket = (list: { days: number; ok?: boolean }[]) => [
    { id: 'expired', label: 'Expired', value: list.filter((c) => c.ok !== false && c.days <= 0).length, tone: 'danger' as const },
    { id: 'week', label: 'Within 7 days', value: list.filter((c) => c.days > 0 && c.days < 7).length, tone: 'danger' as const },
    { id: 'month', label: 'Within 30 days', value: list.filter((c) => c.days >= 7 && c.days < 30).length, tone: 'warning' as const },
    { id: 'ok', label: 'Later', value: list.filter((c) => c.days >= 30).length, tone: PAL.okSegment },
    ...(list.some((c) => c.ok === false) ? [{ id: 'unknown', label: 'Unknown', value: list.filter((c) => c.ok === false).length, tone: 'neutral' as const }] : []),
  ]
  const daysCell = (d: number) => {
    const t = expiryTone(d)
    return <StatusDot status={t === 'ok' ? PAL.okDot : t === 'warning' ? 'warning' : 'error'} label={d < 0 ? `expired ${-d} d ago` : d === 0 ? 'expires today' : `${d} days`} size="sm" pulse={false} />
  }

  const target = PROBES.find((p) => p.instance === open)
  const targetCert = certs.find((c) => c.instance === open)
  const targetPhases = phases.data.filter((x) => x.metric.instance === open)

  return (
    <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Endpoints' }]}>
      <PageHeader
        pretitle="Infrastructure"
        title="Endpoints"
        description={`${PROBES.length} checks · ${down} down · ${certs.filter((c) => c.days < 30).length} certificates and ${domains.filter((d) => d.ok && d.days < 30).length} domains expire within 30 days`}
        actions={<TimeRangePicker value={range} onChange={(r) => set({ range: r })} />}
      />
      <Tabs selectedKey={tab} onSelectionChange={(k) => set({ tab: String(k) })}>
        <Tabs.ListContainer>
          <Tabs.List aria-label="Endpoint views">
            {[
              ['checks', 'Checks'],
              ['certificates', 'Certificates'],
              ['domains', 'Domains'],
            ].map(([id, label]) => (
              <Tabs.Tab key={id} id={id}>
                {label}
                <Tabs.Indicator />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.ListContainer>

        <Tabs.Panel id="checks" className="flex flex-col gap-4 px-0 pt-4">
          <div className="grid gap-4 lg:grid-cols-3">
            <KpiGroup
              aria-label="Checks summary"
              orientation="vertical"
              items={[
                { id: 'checks', label: 'Checks', value: PROBES.length, caption: `from ${PROBE_LOCATIONS.length} probe locations` },
                { id: 'down', label: 'Down everywhere', value: down, of: PROBES.length, tone: down ? 'danger' : 'default' },
                { id: 'uptime', label: `Uptime, last ${range}`, value: uptimeAvg, format: { style: 'percent', minimumFractionDigits: 2 }, tone: uptimeAvg !== null && uptimeAvg < 0.99 ? 'warning' : 'default' },
                { id: 'latency', label: 'Median latency, last probe', value: medianMs, suffix: 'ms' },
              ]}
            />
            <Widget
              className="lg:col-span-2"
              title="Checks by probe location"
              description="Every target is probed from each location. A failure seen from one place only is the network path, not the target. Pick a location to see the table from there."
              legend={[
                { label: 'OK', color: 'var(--accent)' },
                { label: 'Fails from here only', color: 'var(--warning)' },
                { label: 'No data', color: 'var(--muted)' },
              ]}
              actions={<QueryInspector query={BLACKBOX.byLocation.promql} help={BLACKBOX.byLocation.help} source={byLocation.source} label="Query for checks by probe location" />}
              flush
            >
              <GeoMap aria-label="Probe locations" markers={markers} arcs={arcs} selectedId={loc?.id ?? null} onMarkerPress={(m) => set({ loc: m.id === loc?.id ? null : m.id })} showLabels="selected" className="p-2" />
            </Widget>
          </div>
          <DataTable
            aria-label="Checks"
            columns={checkCols}
            rows={PROBES}
            getRowId={(p) => p.instance}
            getRowLabel={(p) => p.instance}
            defaultSort={{ column: 'status', direction: 'ascending' }}
            minWidth={760}
            onRowAction={(p) => set({ target: p.instance })}
            toolbar={
              <div className="flex flex-wrap items-center gap-2">
                <Head title="blackbox_exporter probes" query={BLACKBOX.success} source={success.source} />
                {loc && (
                  <Button size="sm" variant="secondary" onPress={() => set({ loc: null })} aria-label={`Seen from ${loc.city}. Show all locations`}>
                    Seen from {loc.city}
                    <Xmark />
                  </Button>
                )}
              </div>
            }
          />
        </Tabs.Panel>

        <Tabs.Panel id="certificates" className="flex flex-col gap-4 px-0 pt-4">
          <Card>
            <Card.Content className="flex flex-col gap-3">
              <Head title="TLS certificates by time left" query={BLACKBOX.certExpiry} source={certDays.source} />
              <CategoryBar aria-label="Certificates by time left" show="value" segments={bucket(certs)} />
            </Card.Content>
          </Card>
          <DataTable
            aria-label="Certificates"
            rows={certs}
            getRowId={(c) => c.instance}
            getRowLabel={(c) => c.instance}
            defaultSort={{ column: 'days', direction: 'ascending' }}
            minWidth={760}
            onRowAction={(c) => set({ target: c.instance })}
            columns={[
              { id: 'host', header: 'Host name', isRowHeader: true, sortValue: (c) => c.instance, cell: (c) => <span className="font-mono text-[13px]">{new URL(c.instance).hostname}</span> },
              { id: 'days', header: 'Expires in', sortValue: (c) => c.days, cell: (c) => daysCell(c.days) },
              { id: 'at', header: 'On', sortValue: (c) => c.at, cell: (c) => <span className="text-muted tabular-nums">{fmtDate(c.at)}</span> },
              { id: 'issuer', header: 'Issuer', sortValue: (c) => c.chain?.issuer ?? '', cell: (c) => <span className="text-sm">{c.chain?.issuer.replace('CN=', '') ?? '–'}</span> },
              { id: 'tls', header: 'TLS', sortValue: (c) => c.tls ?? '', cell: (c) => <span className={c.tls === 'TLS 1.2' ? 'text-warning' : 'text-muted'}>{c.tls ?? '–'}</span> },
            ]}
          />
        </Tabs.Panel>

        <Tabs.Panel id="domains" className="flex flex-col gap-4 px-0 pt-4">
          <Card>
            <Card.Content className="flex flex-col gap-3">
              <Head title="Domain registrations by time left" query={BLACKBOX.domainExpiry} source={domDays.source} />
              <CategoryBar aria-label="Domains by time left" show="value" segments={bucket(domains)} />
            </Card.Content>
          </Card>
          <DataTable
            aria-label="Domains"
            rows={domains}
            getRowId={(d) => d.domain}
            getRowLabel={(d) => d.domain}
            defaultSort={{ column: 'days', direction: 'ascending' }}
            minWidth={600}
            columns={[
              { id: 'domain', header: 'Domain', isRowHeader: true, sortValue: (d) => d.domain, cell: (d) => <span className="font-mono text-[13px]">{d.domain}</span> },
              { id: 'days', header: 'Expires in', sortValue: (d) => (d.ok ? d.days : Infinity), cell: (d) => (d.ok ? daysCell(d.days) : <StatusDot status="offline" label="unknown" size="sm" pulse={false} />) },
              { id: 'at', header: 'On', sortValue: (d) => d.days, cell: (d) => <span className="text-muted tabular-nums">{d.ok ? fmtDate(nowSeconds() + d.days * 86400) : '–'}</span> },
              { id: 'whois', header: 'WHOIS', sortValue: (d) => Number(d.ok), cell: (d) => <StatusDot status={d.ok ? PAL.okDot : 'warning'} label={d.ok ? 'ok' : 'lookup failing'} size="sm" pulse={false} /> },
            ]}
          />
        </Tabs.Panel>
      </Tabs>

      <EntityDrawer
        isOpen={Boolean(target)}
        onOpenChange={(o) => !o && set({ target: null })}
        kind={target ? `${KIND[target.job]} check` : 'Check'}
        icon={<Globe />}
        title={target?.instance ?? ''}
        subtitle={target?.host ? <Link href={`/observability/hosts/${target.host}?tab=checks`}>Host {target.host}</Link> : 'External endpoint'}
        status={target && <StatusDot status={up(target.instance) ? PAL.okDot : 'error'} label={up(target.instance) ? 'Up' : 'Down'} size="sm" pulse={false} />}
        defaultWidth={600}
      >
        {target && (
          <div className="flex flex-col gap-6">
            <TimeSeriesChart
              title="Probe duration"
              labels={axis(range)}
              unit="ms"
              height={180}
              mode="area"
              series={[{ id: 'd', name: 'duration', data: series(target.instance).map((v) => v * 1000) }]}
              controls={<QueryInspector query={`probe_duration_seconds{instance="${target.instance}"}`} label="Query for probe duration" />}
            />
            {targetPhases.length > 0 && (
              <section aria-labelledby="ph" className="flex flex-col gap-2">
                <Head title="Last HTTP request, by phase" query={BLACKBOX.phases} />
                <span id="ph" className="sr-only">
                  Last HTTP request, by phase
                </span>
                <CategoryBar aria-label="HTTP phases" show="value" legend="vertical" formatValue={ms} segments={HTTP_PHASES.map((ph, i) => ({ id: ph, label: ph, value: targetPhases.find((x) => x.metric.phase === ph)?.value ?? 0, slot: i }))} />
              </section>
            )}
            <DescriptionList
              columns={2}
              size="sm"
              items={[
                { label: 'Probe', value: target.job },
                { label: 'HTTP status', value: String(status.data.find((x) => x.metric.instance === target.instance)?.value ?? '–') },
                ...(targetCert
                  ? [
                      { label: 'Certificate', value: daysCell(targetCert.days) },
                      { label: 'Expires', value: fmtDate(targetCert.at) },
                      { label: 'Issuer', value: targetCert.chain?.issuer.replace('CN=', '') ?? '–', span: 2 },
                      { label: 'SHA-256', value: <span className="font-mono text-xs break-all">{targetCert.chain?.fingerprint_sha256}</span>, span: 2 },
                    ]
                  : []),
              ]}
            />
          </div>
        )}
      </EntityDrawer>
    </AppLayout>
  )
}
