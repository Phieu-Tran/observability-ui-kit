// Prometheus TSDB status on the Metrics page: how many series the head holds, which metrics and labels make them,
// and whether the count keeps climbing (a label that keeps getting new values).
import { Card, Meter } from '@heroui/react'
import { Sparkline } from '../../../../composites/sparkline/component'
import { QueryInspector } from '../../../../domains/observability/query-inspector/component'
import { HEAD_SERIES, tsdbMock } from '../../../data/exporters'
import { useRange, useTsdbStatus } from '../../../data/prom'

const compact = (v: number) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(v)
const mb = (v: number) => `${(v / 1e6).toFixed(v >= 1e7 ? 0 : 1)} MB`

/** Labels with this many values or more are flagged: usually a URL, an id or a query in a label. */
const HIGH = 10_000

/** A ranked list with a bar per row: long metric names stay readable (Prometheus TSDB status shows tables). */
function Ranked({ title, rows, format, flag }: { title: string; rows: { name: string; value: number }[]; format: (v: number) => string; flag?: (v: number) => boolean }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <section className="flex min-w-0 flex-col gap-2" aria-label={title}>
      <h3 className="text-sm font-medium">{title}</h3>
      <ol className="flex flex-col gap-2">
        {rows.map((r) => (
          <li key={r.name} className="flex min-w-0 flex-col gap-1">
            <div className="flex min-w-0 justify-between gap-3 text-sm">
              <span className="min-w-0 truncate font-mono text-[13px]" title={r.name}>
                {r.name}
              </span>
              <span className="shrink-0 tabular-nums">{format(r.value)}</span>
            </div>
            <Meter aria-label={`${r.name}: ${format(r.value)}`} value={(r.value / max) * 100} size="sm" color={flag?.(r.value) ? 'warning' : 'accent'} className="w-full">
              <Meter.Track>
                <Meter.Fill />
              </Meter.Track>
            </Meter>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function Cardinality() {
  const tsdb = useTsdbStatus(tsdbMock)
  const trend = useRange(HEAD_SERIES, '7d')
  const d = tsdb.data
  if (!d) return null
  const series = trend.data[0]?.values ?? []
  const growth = series.length > 1 ? (series.at(-1)! - series[0]) / series[0] : 0
  const hot = d.labelValueCountByLabelName.filter((l) => l.value >= HIGH)
  const stats = [
    { label: 'Series in the head', value: compact(d.headStats.numSeries) },
    { label: 'Label pairs', value: compact(d.headStats.numLabelPairs) },
    { label: 'Chunks', value: compact(d.headStats.chunkCount) },
  ]
  return (
    <Card className="mt-4">
      <Card.Header className="flex flex-row flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <Card.Title>Series and cardinality</Card.Title>
          <Card.Description>What Prometheus keeps in memory, and which metrics and labels make it</Card.Description>
        </div>
        <QueryInspector query="GET /api/v1/status/tsdb?limit=10" language="http" help="Prometheus TSDB status: head stats and the top metrics and labels by series." source={tsdb.source} label="Request for TSDB status" />
      </Card.Header>
      <Card.Content className="flex flex-col gap-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col gap-1 rounded-2xl bg-default/40 p-3">
              <span className="text-sm text-muted">{s.label}</span>
              <span className="font-mono text-2xl font-semibold tabular-nums">{s.value}</span>
            </div>
          ))}
          <div className="flex flex-col gap-1 rounded-2xl bg-default/40 p-3">
            <span className="flex items-center justify-between gap-2 text-sm text-muted">
              Last 7 days
              <QueryInspector query={HEAD_SERIES.promql} help={HEAD_SERIES.help} source={trend.source} label="Query for series over 7 days" />
            </span>
            <span className={`text-sm font-medium ${growth > 0.1 ? 'text-warning' : ''}`}>
              {growth >= 0 ? '+' : ''}
              {(growth * 100).toFixed(0)}% series
            </span>
            <Sparkline data={series} width="100%" height={28} color={0} aria-label={`Series in the head over 7 days, ${growth >= 0 ? 'up' : 'down'} ${(Math.abs(growth) * 100).toFixed(0)}%`} />
          </div>
        </div>
        {hot.length > 0 && (
          <p className="rounded-xl bg-warning-soft px-3 py-2 text-sm text-warning-soft-foreground" role="note">
            {hot.map((l) => `${l.name} has ${compact(l.value)} values`).join(', ')}: labels like these (a URL, a query id) multiply series. Drop or bucket them with a relabel rule.
          </p>
        )}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[repeat(3,minmax(0,1fr))]">
          <Ranked title="Metrics with the most series" rows={d.seriesCountByMetricName} format={compact} flag={(v) => v >= 100_000} />
          <Ranked title="Labels with the most values" rows={d.labelValueCountByLabelName} format={compact} flag={(v) => v >= HIGH} />
          <div className="flex flex-col gap-6">
            <Ranked title="Labels using the most memory" rows={d.memoryInBytesByLabelName} format={mb} />
            <Ranked title="Label pairs with the most series" rows={d.seriesCountByLabelValuePair} format={compact} />
          </div>
        </div>
      </Card.Content>
    </Card>
  )
}
