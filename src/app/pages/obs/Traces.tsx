import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card, ListBox, ProgressBar, Table, ToggleButton, ToggleButtonGroup, Tooltip } from '@heroui/react'
import { DescriptionList } from '../../../composites/description-list/component'
import { StatusDot } from '../../../composites/status-dot/component'
import { Statistic } from '../../../composites/statistic/component'
import { PageHeader } from '../../blocks/PageHeader'
import { relative } from '../../data/seed'
import { QueryBar, type ParsedQuery, type QueryField } from '../../../domains/observability/query-bar/component'
import { traces, type Span } from '../../data/telemetry'
import { AppLayout } from '../../layout/AppLayout'
import { NotFoundPage } from '../ErrorPages'

const TRACE_FIELDS: QueryField[] = [
  { key: 'service', values: [...new Set(traces.flatMap((t) => t.spans.map((sp) => sp.service)))], description: 'Any span in this service' },
  { key: 'status', values: ['ok', 'error'], description: 'Trace status' },
  { key: 'min_ms', values: ['200', '500', '800', '1200'], description: 'Slower than (ms)' },
]

export function TraceList() {
  const navigate = useNavigate()
  const [status, setStatus] = useState('all')
  const [query, setQuery] = useState<ParsedQuery>({ filters: [], text: '' })
  // A trace matches when every filter matches (negated ones must not), and the free text is in its id or root span.
  const matches = (t: (typeof traces)[number]) =>
    query.filters.every((f) => {
      const hit = f.key === 'service' ? t.spans.some((sp) => sp.service === f.value) : f.key === 'status' ? t.status === f.value : f.key === 'min_ms' ? t.duration >= Number(f.value) : true
      return f.negate ? !hit : hit
    }) && (!query.text || `${t.id} ${t.root}`.toLowerCase().includes(query.text.toLowerCase()))
  const list = traces.filter((t) => (status === 'all' || t.status === status) && matches(t))
  const max = Math.max(...traces.map((t) => t.duration))
  const sorted = [...traces].map((t) => t.duration).sort((a, b) => a - b)
  return (
    <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Traces' }]}>
      <PageHeader
        pretitle="Observability"
        title="Traces"
        description="POST /api/checkout across 5 services"
        actions={
          <ToggleButtonGroup aria-label="Status" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[status]} onSelectionChange={(k) => setStatus(String([...k][0]))}>
            <ToggleButton id="all">All</ToggleButton>
            <ToggleButton id="ok">
              <ToggleButtonGroup.Separator />
              OK
            </ToggleButton>
            <ToggleButton id="error">
              <ToggleButtonGroup.Separator />
              Errors
            </ToggleButton>
          </ToggleButtonGroup>
        }
      />
      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <Card>
          <Card.Content>
            <Statistic label="p50 duration" value={sorted[Math.floor(sorted.length / 2)]} suffix="ms" size="sm" />
          </Card.Content>
        </Card>
        <Card>
          <Card.Content>
            <Statistic label="p95 duration" value={sorted[Math.floor(sorted.length * 0.95)]} suffix="ms" size="sm" />
          </Card.Content>
        </Card>
        <Card>
          <Card.Content>
            <Statistic label="Error traces" value={(traces.filter((t) => t.status === 'error').length / traces.length) * 100} precision={1} suffix="%" size="sm" />
          </Card.Content>
        </Card>
      </div>
      <Card>
        <Card.Content className="flex flex-col gap-4">
          <QueryBar
            aria-label="Filter traces"
            fields={TRACE_FIELDS}
            placeholder="Filter traces, e.g. service:billing status:error min_ms:800"
            onSubmit={(_, p) => setQuery(p)}
            onChange={(q) => !q && setQuery({ filters: [], text: '' })}
          />
          <p className="text-sm text-muted" aria-live="polite">
            {list.length} of {traces.length} traces
          </p>
          <Table variant="secondary">
            <Table.ScrollContainer>
              <Table.Content aria-label="Traces" className="min-w-[760px]" onRowAction={(k) => navigate(`/observability/traces/${k}`)}>
                <Table.Header>
                  <Table.Column isRowHeader>Trace</Table.Column>
                  <Table.Column>Root span</Table.Column>
                  <Table.Column>Spans</Table.Column>
                  <Table.Column>Status</Table.Column>
                  <Table.Column className="w-64">Duration</Table.Column>
                  <Table.Column>Started</Table.Column>
                </Table.Header>
                <Table.Body renderEmptyState={() => <p className="p-8 text-center text-sm text-muted">No traces match this filter.</p>}>
                  {list.map((t) => (
                    <Table.Row key={t.id} id={t.id}>
                      <Table.Cell className="font-mono text-xs">{t.id}</Table.Cell>
                      <Table.Cell className="text-sm">{t.root}</Table.Cell>
                      <Table.Cell className="tabular-nums">{t.spans.length}</Table.Cell>
                      <Table.Cell>
                        <StatusDot status={t.status === 'error' ? 'error' : 'success'} label={t.status} size="sm" variant="badge" />
                      </Table.Cell>
                      <Table.Cell>
                        <ProgressBar aria-label={`${t.duration} ms`} size="sm" value={t.duration} maxValue={max} color={t.status === 'error' ? 'danger' : 'accent'} valueLabel={`${t.duration} ms`}>
                          <ProgressBar.Output className="text-xs" />
                          <ProgressBar.Track>
                            <ProgressBar.Fill />
                          </ProgressBar.Track>
                        </ProgressBar>
                      </Table.Cell>
                      <Table.Cell className="text-sm text-muted">{relative(t.time)}</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
        </Card.Content>
      </Card>
    </AppLayout>
  )
}

const SERVICE_SLOT: Record<string, number> = { 'api-gateway': 0, auth: 2, checkout: 6, billing: 1, notifications: 4 }

function depth(spans: Span[], s: Span): number {
  let d = 0
  let p = s.parent
  while (p) {
    d++
    p = spans.find((x) => x.id === p)?.parent
  }
  return d
}

/** Waterfall of spans positioned on a shared time axis; click a span for details. */
export function TraceDetail() {
  const { id } = useParams()
  const t = traces.find((x) => x.id === id)
  const [sel, setSel] = useState<string>('s1')
  const rows = useMemo(() => (t ? t.spans.map((s) => ({ s, d: depth(t.spans, s) })) : []), [t])
  if (!t) return <NotFoundPage />
  const span = t.spans.find((s) => s.id === sel) ?? t.spans[0]
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * t.duration))
  return (
    <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Traces', to: '/observability/traces' }, { label: t.id }]}>
      <PageHeader
        pretitle="Trace"
        title={<span className="font-mono">{t.id}</span>}
        description={`${t.root} · ${t.duration} ms · ${t.spans.length} spans · ${relative(t.time)}`}
        actions={
          <StatusDot status={t.status === 'error' ? 'error' : 'success'} label={t.status === 'error' ? 'Error' : 'OK'} variant="badge" />
        }
      />
      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <Card.Header>
            <Card.Title>Waterfall</Card.Title>
          </Card.Header>
          <Card.Content>
            <div className="mb-2 grid grid-cols-[minmax(10rem,14rem)_1fr] gap-3 text-xs text-muted">
              <span>Span</span>
              <div className="relative h-4">
                {ticks.map((v, i) => (
                  <span key={v} className="absolute -translate-x-1/2 tabular-nums" style={{ left: `${i * 25}%` }}>
                    {v} ms
                  </span>
                ))}
              </div>
            </div>
            <ListBox
              aria-label="Spans"
              selectionMode="single"
              disallowEmptySelection
              selectedKeys={[sel]}
              onSelectionChange={(k) => {
                const id = [...(k as Set<string>)][0]
                if (id) setSel(id)
              }}
              className="flex flex-col gap-1 p-0"
            >
              {rows.map(({ s, d }) => {
                const left = (s.start / t.duration) * 100
                const width = Math.max(0.8, (s.duration / t.duration) * 100)
                const active = s.id === sel
                return (
                  <ListBox.Item key={s.id} id={s.id} textValue={`${s.name}, ${s.service}, ${s.duration.toFixed(0)} ms`} className={`grid w-full grid-cols-[minmax(10rem,14rem)_1fr] items-center gap-3 rounded-lg px-1 py-1 ${active ? 'bg-accent-soft' : ''}`}>
                      <span className="flex min-w-0 flex-col" style={{ paddingInlineStart: d * 14 }}>
                        <span className="truncate text-sm">{s.name}</span>
                        <span className="text-xs text-muted">{s.service}</span>
                      </span>
                      <span className="relative h-5">
                        <Tooltip delay={0}>
                          <span
                            className={`absolute top-0.5 h-4 rounded ${s.error ? 'bg-danger' : ''}`}
                            style={{ left: `${left}%`, width: `${width}%`, background: s.error ? undefined : `var(--chart-${(SERVICE_SLOT[s.service] ?? 0) + 1})` }}
                          />
                          <Tooltip.Content>
                            <p className="text-xs">
                              {s.name}: {s.duration.toFixed(1)} ms (starts at {s.start.toFixed(1)} ms)
                            </p>
                          </Tooltip.Content>
                        </Tooltip>
                        <span
                          className="absolute top-0.5 text-xs whitespace-nowrap tabular-nums text-muted"
                          style={left + width > 82 ? { right: `calc(${100 - left}% + 6px)` } : { left: `calc(${left + width}% + 6px)` }}
                        >
                          {s.duration.toFixed(0)} ms
                        </span>
                      </span>
                  </ListBox.Item>
                )
              })}
            </ListBox>
          </Card.Content>
        </Card>
        <Card>
          <Card.Header>
            <Card.Title>{span.name}</Card.Title>
            <Card.Description>{span.service}</Card.Description>
          </Card.Header>
          <Card.Content>
            <DescriptionList
              columns={1}
              size="sm"
              items={[
                { label: 'Span id', value: <span className="font-mono">{span.id}</span> },
                { label: 'Parent', value: span.parent ?? '—' },
                { label: 'Start', value: `${span.start.toFixed(1)} ms` },
                { label: 'Duration', value: `${span.duration.toFixed(1)} ms` },
                { label: 'Share of trace', value: `${((span.duration / t.duration) * 100).toFixed(1)}%` },
                { label: 'Status', value: <StatusDot status={span.error ? 'error' : 'success'} label={span.error ? 'error · 502 from card processor' : 'ok'} size="sm" variant="badge" /> },
              ]}
            />
          </Card.Content>
        </Card>
      </div>
    </AppLayout>
  )
}
