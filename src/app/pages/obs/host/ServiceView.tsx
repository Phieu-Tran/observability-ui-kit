import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, ToggleButton, ToggleButtonGroup } from '@heroui/react'
import { ChartLine } from '@gravity-ui/icons'
import { DataTable, type DataTableColumn } from '../../../../blocks/data-table/component'
import { EntityDrawer } from '../../../../blocks/entity-drawer/component'
import { FilterBar } from '../../../../blocks/filter-bar/component'
import { StatusDot } from '../../../../composites/status-dot/component'
import { QueryInspector } from '../../../../domains/observability/query-inspector/component'
import { ServiceLogo } from '../../../../domains/observability/service-logo/component'
import { ServicePicker } from '../../../../domains/observability/service-picker/component'
import { ES, GRAYLOG, KAFKA, MONGO, NODE, PG, REDIS, scrapeMock, TECH, TECH_ORDER, techOf, UP, WIN, type Tech } from '../../../data/exporters'
import { useInstant, useRange, useTargets, type PromSample, type PromSeries } from '../../../data/prom'
import { Sparkline } from '../../../../composites/sparkline/component'
import { CoverageMatrix } from './CoverageMatrix'
import { PAL } from '../../../palette'
import { num, pct, ServicePanels } from './panels'

interface Row {
  id: string
  tech: Tech
  host: string
  instance: string
  up: boolean
  role?: string
}

const SERVICE_TECHS: Tech[] = TECH_ORDER.filter((t) => t !== 'node' && t !== 'windows')

/** Every instance of every service across hosts in one table, filtered by kind: "all PostgreSQL", "all Redis"… */
export function ServiceView({ roles, problemsOnly = false, mode = 'list', onModeChange }: { roles: Record<string, string | undefined>; problemsOnly?: boolean; mode?: 'list' | 'coverage'; onModeChange?: (m: 'list' | 'coverage') => void }) {
  const [kind, setKind] = useState<string>('services')
  const [q, setQ] = useState('')
  // The row whose preview is open: its exporter's panels in a drawer, without leaving the list.
  const [open, setOpen] = useState<Row | null>(null)
  const navigate = useNavigate()
  const up = useInstant(UP)
  const targets = useTargets(scrapeMock)
  const scrape = (r: Row) => targets.data.find((t) => t.instance === r.instance && techOf(t.job) === r.tech)
  const pgConn = useInstant(PG.connections)
  const redisMem = useInstant(REDIS.memory)
  const mongoConn = useInstant(MONGO.connections)
  const kafkaLag = useInstant(KAFKA.lag)
  const esHealth = useInstant(ES.health)
  const glJournal = useInstant(GRAYLOG.journal)
  const nodeMem = useInstant(NODE.mem)
  const winMem = useInstant(WIN.mem)
  // One trend per kind for the last hour, drawn in the row: the number each exporter's dashboard leads with over time.
  const pgTps = useRange(PG.tps, '1h')
  const redisOps = useRange(REDIS.ops, '1h')
  const mongoOps = useRange(MONGO.opcounters, '1h')
  const kafkaIn = useRange(KAFKA.produceRate, '1h')
  const esIndexing = useRange(ES.indexing, '1h')
  const glIn = useRange(GRAYLOG.inputRate, '1h')
  const nodeCpu = useRange(NODE.cpu, '1h')
  const winCpu = useRange(WIN.cpu, '1h')

  const rows: Row[] = up.data.flatMap((s) => {
    const tech = techOf(s.metric.job)
    return tech ? [{ id: s.metric.instance + s.metric.job, tech, host: s.metric.instance.split(':')[0], instance: s.metric.instance, up: s.value === 1, role: roles[s.metric.instance] }] : []
  })
  const count = (t: string) => rows.filter((r) => (t === 'services' ? SERVICE_TECHS.includes(r.tech) : r.tech === t)).length

  const at = (samples: PromSample[], r: Row) => samples.find((x) => x.metric.instance === r.instance)?.value
  // One headline number per kind, the one its exporter's dashboard leads with.
  const headline = (r: Row): { text: string; bad?: boolean } => {
    if (!r.up) return { text: 'no data', bad: true }
    switch (r.tech) {
      case 'postgres': {
        const v = at(pgConn.data, r)
        return { text: `${pct(v)} of max connections`, bad: (v ?? 0) > 0.8 }
      }
      case 'redis': {
        const v = at(redisMem.data, r)
        return { text: `${pct(v)} of maxmemory`, bad: (v ?? 0) > 0.9 }
      }
      case 'mongodb':
        return { text: `${num(at(mongoConn.data, r))} connections` }
      case 'kafka': {
        const worst = [...kafkaLag.data].sort((a, b) => b.value - a.value)[0]
        return { text: worst ? `max lag ${num(worst.value)} (${worst.metric.consumergroup})` : '–', bad: (worst?.value ?? 0) > 100_000 }
      }
      case 'elasticsearch': {
        const c = esHealth.data[0]?.metric.color
        return { text: `cluster ${c ?? '–'}`, bad: c !== 'green' }
      }
      case 'graylog': {
        const v = at(glJournal.data, r)
        return { text: `journal ${pct(v)}`, bad: (v ?? 0) > 0.5 }
      }
      case 'node':
        return { text: `memory ${pct(at(nodeMem.data, r))}` }
      case 'windows':
        return { text: `memory ${pct(at(winMem.data, r))}` }
    }
  }

  /** Sum the series of one instance (or of all, for cluster-wide numbers) point by point. */
  const sum = (series: PromSeries[], instance?: string) => {
    const list = instance ? series.filter((x) => x.metric.instance === instance) : series
    if (!list.length) return []
    return list[0].values.map((_, i) => list.reduce((a, x) => a + (x.values[i] ?? 0), 0))
  }
  const fmt = (v: number) => num(v)
  const trend = (r: Row): { data: number[]; unit: string; last: string } | null => {
    if (!r.up) return null
    const pick = (data: number[], unit: string, f: (v: number) => string = fmt) => (data.length ? { data, unit, last: f(data[data.length - 1]) } : null)
    switch (r.tech) {
      case 'postgres':
        return pick(sum(pgTps.data, r.instance), 'transactions/s')
      case 'redis':
        return pick(sum(redisOps.data, r.instance), 'commands/s')
      case 'mongodb':
        return pick(sum(mongoOps.data, r.instance), 'operations/s')
      case 'kafka':
        return pick(sum(kafkaIn.data), 'messages/s in')
      case 'elasticsearch':
        return pick(sum(esIndexing.data), 'docs/s indexed')
      case 'graylog':
        return pick(sum(glIn.data, r.instance), 'messages/s in')
      case 'node':
        return pick(sum(nodeCpu.data, r.instance), 'CPU', (v) => pct(v))
      case 'windows':
        return pick(sum(winCpu.data, r.instance), 'CPU', (v) => pct(v))
    }
  }

  /** The host under a service: CPU (last point of the last hour) and memory now, from its node or windows exporter. */
  const hostLoad = (host: string): { cpu?: number; mem?: number } => {
    const at = (series: PromSeries[], inst: string) => series.find((x) => x.metric.instance === inst)?.values.at(-1)
    const n = `${host}:9100`
    const w = `${host}:9182`
    const cpu = at(nodeCpu.data, n) ?? at(winCpu.data, w)
    const mem = nodeMem.data.find((x) => x.metric.instance === n)?.value ?? winMem.data.find((x) => x.metric.instance === w)?.value
    return { cpu, mem }
  }

  const shown = rows.filter(
    (r) => (kind === 'services' ? SERVICE_TECHS.includes(r.tech) : r.tech === kind) && (!q || `${r.host} ${r.role ?? ''}`.toLowerCase().includes(q.toLowerCase())) && (!problemsOnly || headline(r).bad),
  )

  const columns: DataTableColumn<Row>[] = [
    {
      id: 'tech',
      header: 'Service',
      width: 160,
      sortValue: (r) => TECH_ORDER.indexOf(r.tech),
      cell: (r) => (
        <span className="flex items-center gap-2 whitespace-nowrap font-medium">
          <ServiceLogo name={r.tech} size="sm" tile />
          {TECH[r.tech].label}
        </span>
      ),
    },
    {
      id: 'host',
      header: 'Host · role',
      isRowHeader: true,
      width: 210,
      sortValue: (r) => r.host,
      cell: (r) => (
        <span className="flex min-w-0 flex-col whitespace-nowrap">
          <span className="font-mono text-[13px]">{r.instance}</span>
          <span className="truncate text-xs text-muted">{r.role ?? '–'}</span>
        </span>
      ),
    },
    {
      id: 'up',
      header: 'Last scrape',
      width: 180,
      sortValue: (r) => Number(r.up),
      cell: (r) => {
        const t = scrape(r)
        return (
          <span className="flex min-w-0 flex-col gap-0.5">
            <StatusDot status={r.up ? PAL.okDot : 'error'} label={r.up ? 'up' : 'down'} size="sm" pulse={false} />
            {t &&
              (t.lastError ? (
                <span className="max-w-40 truncate font-mono text-[11px] text-danger" title={t.lastError}>
                  {t.lastError}
                </span>
              ) : (
                <span className="text-xs text-muted tabular-nums">
                  {Math.round(t.lastScrapeAgo)} s ago · {t.lastScrapeDuration < 1 ? `${Math.round(t.lastScrapeDuration * 1000)} ms` : `${t.lastScrapeDuration.toFixed(1)} s`}
                </span>
              ))}
          </span>
        )
      },
    },
    {
      id: 'load',
      header: 'Host CPU · RAM',
      width: 170,
      sortValue: (r) => hostLoad(r.host).cpu ?? -1,
      cell: (r) => {
        const { cpu, mem } = hostLoad(r.host)
        if (cpu === undefined && mem === undefined) return <span className="text-sm text-muted">no OS exporter</span>
        const bar = (label: string, v?: number) => (
          <span className="flex items-center gap-2">
            <span className="w-8 text-xs text-muted">{label}</span>
            <span className="h-1.5 w-14 overflow-hidden rounded-full bg-default" aria-hidden>
              <span className={`block h-full rounded-full ${(v ?? 0) >= 0.9 ? 'bg-danger' : (v ?? 0) >= 0.8 ? 'bg-warning' : 'bg-accent'}`} style={{ width: `${Math.round((v ?? 0) * 100)}%` }} />
            </span>
            <span className={`w-9 text-end text-xs tabular-nums ${(v ?? 0) >= 0.9 ? 'font-medium text-danger' : ''}`}>{pct(v)}</span>
          </span>
        )
        return (
          <span className="flex flex-col gap-1 whitespace-nowrap">
            {bar('CPU', cpu)}
            {bar('RAM', mem)}
          </span>
        )
      },
    },
    {
      id: 'trend',
      header: 'Last hour',
      width: 230,
      cell: (r) => {
        const tr = trend(r)
        return tr ? (
          <span className="flex items-center gap-3 whitespace-nowrap">
            <Sparkline data={tr.data} type="area" width={96} height={28} aria-label={`${TECH[r.tech].label} on ${r.instance}, ${tr.unit}, last hour`} />
            <span className="flex flex-col leading-tight">
              <span className="font-medium tabular-nums">{tr.last}</span>
              <span className="text-xs text-muted">{tr.unit}</span>
            </span>
          </span>
        ) : (
          <span className="text-sm text-muted">no data</span>
        )
      },
    },
    {
      id: 'headline',
      header: 'Now',
      cell: (r) => {
        const h = headline(r)
        return <span className={`text-sm ${h.bad ? 'font-medium text-danger' : ''}`}>{h.text}</span>
      },
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      {/* A few services as buttons with their logo, the rest behind "more" with a search: 26 jobs no longer scroll sideways. */}
      <ServicePicker
        aria-label="Kind of service"
        value={kind === 'services' ? null : kind}
        onChange={(id) => setKind(id ?? 'services')}
        allCount={count('services')}
        options={[...SERVICE_TECHS, 'node' as const, 'windows' as const]
          .map((t) => ({ id: t, label: TECH[t].label, count: count(t), problems: rows.filter((r) => r.tech === t && !r.up).length }))
          .filter((o) => o.count > 0)}
      />
      <FilterBar
        search={{ value: q, onChange: setQ, placeholder: 'Host or role', 'aria-label': 'Search services' }}
        end={
          <span className="flex items-center gap-2">
            {/* Coverage: which host runs which exporter, and where one is missing (Prometheus 3 target health). */}
            <ToggleButtonGroup aria-label="Show" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[mode]} onSelectionChange={(k) => onModeChange?.([...k][0] as 'list' | 'coverage')}>
              <ToggleButton id="list">List</ToggleButton>
              <ToggleButton id="coverage">
                <ToggleButtonGroup.Separator />
                Coverage
              </ToggleButton>
            </ToggleButtonGroup>
            <QueryInspector query="up" help="One row per scrape target; the job label says which exporter. Last scrape and errors come from /api/v1/targets." source={up.source} label="Query for the service list" />
          </span>
        }
      />
      {mode === 'coverage' ? (
        <CoverageMatrix up={up.data} targets={targets.data} search={q} problemsOnly={problemsOnly} />
      ) : (
        <DataTable
          aria-label="Services across hosts"
          columns={columns}
          rows={shown}
          getRowId={(r) => r.id}
          getRowLabel={(r) => r.instance}
          defaultSort={{ column: 'tech', direction: 'ascending' }}
          minWidth={1100}
          pageSize={15}
          onRowAction={setOpen}
          summary={({ from, to, total }) => `Showing ${from}–${to} of ${total} · click a row for its charts`}
        />
      )}
      <EntityDrawer
        isOpen={Boolean(open)}
        onOpenChange={(o) => !o && setOpen(null)}
        kind={open ? TECH[open.tech].label : 'Service'}
        icon={open && <ServiceLogo name={open.tech} />}
        title={open?.instance ?? ''}
        subtitle={open ? [open.role, open.host].filter(Boolean).join(' · ') : undefined}
        status={open && <StatusDot status={open.up ? PAL.okDot : 'error'} label={open.up ? 'Up' : 'Down'} size="sm" pulse={false} />}
        defaultWidth={880}
        actions={
          open && (
            <Button size="sm" variant="secondary" onPress={() => navigate(`/observability/hosts/${open.host}?tab=${open.tech}`)}>
              <ChartLine />
              Open host
            </Button>
          )
        }
        tabs={
          open
            ? [
                { id: 'overview', label: 'Last hour', content: <ServicePanels tech={open.tech} instance={open.instance} up={open.up} range="1h" /> },
                {
                  id: 'target',
                  label: 'Scrape target',
                  content: (() => {
                    const t = scrape(open)
                    return t ? (
                      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                        <dt className="text-muted">Job</dt>
                        <dd className="font-mono">{t.job}</dd>
                        <dt className="text-muted">Instance</dt>
                        <dd className="font-mono">{t.instance}</dd>
                        <dt className="text-muted">Health</dt>
                        <dd>{t.health}</dd>
                        <dt className="text-muted">Last scrape</dt>
                        <dd className="tabular-nums">
                          {Math.round(t.lastScrapeAgo)} s ago · took {t.lastScrapeDuration < 1 ? `${Math.round(t.lastScrapeDuration * 1000)} ms` : `${t.lastScrapeDuration.toFixed(1)} s`} · every {t.scrapeInterval}
                        </dd>
                        {t.lastError && (
                          <>
                            <dt className="text-muted">Error</dt>
                            <dd className="break-all font-mono text-xs text-danger">{t.lastError}</dd>
                          </>
                        )}
                      </dl>
                    ) : (
                      <p className="text-sm text-muted">Prometheus did not report this target.</p>
                    )
                  })(),
                },
              ]
            : undefined
        }
      />
    </div>
  )
}
