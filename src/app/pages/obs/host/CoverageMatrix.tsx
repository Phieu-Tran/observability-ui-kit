import { Link } from '@heroui/react'
import { DataTable, type DataTableColumn } from '../../../../blocks/data-table/component'
import { StatusDot } from '../../../../composites/status-dot/component'
import { TECH, TECH_ORDER, techOf, type Tech } from '../../../data/exporters'
import { infraHosts, type InfraHost } from '../../../data/infra'
import type { PromSample, ScrapeTarget } from '../../../data/prom'
import { PAL } from '../../../palette'

type Cell = 'up' | 'down' | 'missing' | 'none'

/** Every host gets an OS exporter; the rest is optional, so only the OS column can be "missing". */
const expected = (h: InfraHost): Tech => (h.os.startsWith('Windows') ? 'windows' : 'node')

/**
 * Hosts × exporters: which host runs which exporter, which ones fail to scrape, and where the OS exporter was never
 * installed. Rows with gaps or failures come first.
 */
export function CoverageMatrix({ up, targets, search = '', problemsOnly = false }: { up: PromSample[]; targets: ScrapeTarget[]; search?: string; problemsOnly?: boolean }) {
  const techs = TECH_ORDER.filter((t) => up.some((s) => techOf(s.metric.job) === t))
  const cell = (h: InfraHost, t: Tech): Cell => {
    const s = up.find((x) => techOf(x.metric.job) === t && x.metric.instance.split(':')[0] === h.id)
    if (s) return s.value === 1 ? 'up' : 'down'
    return expected(h) === t ? 'missing' : 'none'
  }
  const issues = (h: InfraHost) => techs.filter((t) => cell(h, t) === 'down' || cell(h, t) === 'missing').length
  const rows = infraHosts.filter((h) => h.kind !== 'Network' && (!search || h.id.includes(search.toLowerCase())) && (!problemsOnly || issues(h) > 0))
  const errorOf = (h: InfraHost, t: Tech) => targets.find((x) => techOf(x.job) === t && x.instance.split(':')[0] === h.id)?.lastError

  const columns: DataTableColumn<InfraHost>[] = [
    {
      id: 'host',
      header: 'Host',
      isRowHeader: true,
      sortValue: (h) => h.id,
      cell: (h) => (
        <Link href={`/observability/hosts/${h.id}`} className="font-mono text-[13px]">
          {h.id}
        </Link>
      ),
    },
    { id: 'kind', header: 'Kind', sortValue: (h) => h.kind, cell: (h) => <span className="text-sm text-muted">{h.kind}</span> },
    ...techs.map(
      (t): DataTableColumn<InfraHost> => ({
        id: t,
        header: TECH[t].label,
        sortValue: (h) => ['down', 'missing', 'up', 'none'].indexOf(cell(h, t)),
        cell: (h) => {
          const c = cell(h, t)
          if (c === 'none') return <span className="text-muted" aria-label="not installed">·</span>
          if (c === 'missing')
            return (
              <span title={`${TECH[t].exporter} is not scraped on this host`}>
                <StatusDot status="warning" label="missing" size="sm" pulse={false} />
              </span>
            )
          return (
            <span title={c === 'down' ? errorOf(h, t) : undefined}>
              <StatusDot status={c === 'up' ? PAL.okDot : 'error'} label={c} size="sm" pulse={false} />
            </span>
          )
        },
      }),
    ),
    { id: 'issues', header: 'Gaps', align: 'end', sortValue: (h) => issues(h), cell: (h) => <span className={`tabular-nums ${issues(h) ? 'font-medium text-danger' : 'text-muted'}`}>{issues(h)}</span> },
  ]

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted">
        {infraHosts.filter((h) => h.kind !== 'Network' && cell(h, expected(h)) === 'missing').length} hosts have no OS exporter ·{' '}
        {up.filter((s) => s.value !== 1).length} {up.filter((s) => s.value !== 1).length === 1 ? "target fails" : "targets fail"} to scrape · network devices are watched by blackbox checks (Endpoints)
      </p>
      <DataTable aria-label="Exporters per host" columns={columns} rows={rows} getRowId={(h) => h.id} getRowLabel={(h) => h.id} defaultSort={{ column: 'issues', direction: 'descending' }} minWidth={980} pageSize={15} />
    </div>
  )
}
