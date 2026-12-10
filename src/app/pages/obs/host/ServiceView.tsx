import { useState } from 'react'
import { Link, ToggleButton, ToggleButtonGroup } from '@heroui/react'
import { DataTable, type DataTableColumn } from '../../../../blocks/data-table/component'
import { FilterBar } from '../../../../blocks/filter-bar/component'
import { StatusDot } from '../../../../composites/status-dot/component'
import { QueryInspector } from '../../../../domains/observability/query-inspector/component'
import { ES, GRAYLOG, KAFKA, MONGO, NODE, PG, REDIS, scrapeMock, TECH, TECH_ORDER, techOf, UP, WIN, type Tech } from '../../../data/exporters'
import { useInstant, useTargets, type PromSample } from '../../../data/prom'
import { CoverageMatrix } from './CoverageMatrix'
import { PAL } from '../../../palette'
import { num, pct } from './panels'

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

  const shown = rows.filter(
    (r) => (kind === 'services' ? SERVICE_TECHS.includes(r.tech) : r.tech === kind) && (!q || `${r.host} ${r.role ?? ''}`.toLowerCase().includes(q.toLowerCase())) && (!problemsOnly || headline(r).bad),
  )

  const columns: DataTableColumn<Row>[] = [
    { id: 'tech', header: 'Service', sortValue: (r) => TECH_ORDER.indexOf(r.tech), cell: (r) => <span className="font-medium">{TECH[r.tech].label}</span> },
    {
      id: 'host',
      header: 'Host',
      isRowHeader: true,
      sortValue: (r) => r.host,
      cell: (r) => (
        <Link href={`/observability/hosts/${r.host}?tab=${r.tech}`} className="font-mono text-[13px]">
          {r.instance}
        </Link>
      ),
    },
    { id: 'role', header: 'Role', sortValue: (r) => r.role ?? '', cell: (r) => <span className="text-muted">{r.role ?? '–'}</span> },
    {
      id: 'up',
      header: 'Last scrape',
      sortValue: (r) => Number(r.up),
      cell: (r) => {
        const t = scrape(r)
        return (
          <span className="flex min-w-0 flex-col gap-0.5">
            <StatusDot status={r.up ? PAL.okDot : 'error'} label={r.up ? 'up' : 'down'} size="sm" pulse={false} />
            {t &&
              (t.lastError ? (
                <span className="max-w-64 truncate font-mono text-[11px] text-danger" title={t.lastError}>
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
      id: 'headline',
      header: 'Now',
      cell: (r) => {
        const h = headline(r)
        return <span className={h.bad ? 'font-medium text-danger' : ''}>{h.text}</span>
      },
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <FilterBar
        search={{ value: q, onChange: setQ, placeholder: 'Host or role', 'aria-label': 'Search services' }}
        segments={{
          'aria-label': 'Kind of service',
          value: kind,
          onChange: setKind,
          // Services first; the OS exporters (one per host) come last so they don't swamp the list.
          options: [{ id: 'services', label: 'All services', count: count('services') }, ...[...SERVICE_TECHS, 'node' as const, 'windows' as const].map((t) => ({ id: t, label: TECH[t].label, count: count(t) })).filter((o) => o.count > 0)],
        }}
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
        <DataTable aria-label="Services across hosts" columns={columns} rows={shown} getRowId={(r) => r.id} getRowLabel={(r) => r.instance} defaultSort={{ column: 'tech', direction: 'ascending' }} minWidth={820} pageSize={15} />
      )}
    </div>
  )
}
