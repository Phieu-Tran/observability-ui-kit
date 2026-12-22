import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import type { Key, Selection } from '@heroui/react'
import { Button, Card, Kbd, Label, ListBox, SearchField, Select, Switch, Table, Tag, TagGroup, ToggleButton, ToggleButtonGroup } from '@heroui/react'
import { ArrowDownToLine, FileText } from '@gravity-ui/icons'
import { EntityDrawer } from '../../../blocks/entity-drawer/component'
import { LogPatterns } from '../../../domains/observability/log-patterns/component'
import { BarChart } from '../../../composites/bar-chart/component'
import { CodeBlock } from '../../../composites/code-block/component'
import { DescriptionList } from '../../../composites/description-list/component'
import { Affix } from '../../../composites/mockup-affix/component'
import { LogViewer } from '../../../domains/observability/log-viewer/component'
import { TextShimmer } from '../../../composites/text-shimmer/component'
import { StatusDot } from '../../../composites/status-dot/component'
import { QueryInspector } from '../../../domains/observability/query-inspector/component'
import { LevelChip } from '../../blocks/ObsBits'
import { PageHeader } from '../../../blocks/page-header/component'
import { TimeRangePicker } from '../../blocks/TimeRangePicker'
import type { DateRange } from '../../../composites/date-range-filter/component'
import { GRAYLOG_STREAMS } from '../../data/exporters'
import { fmtTime, NOW, rng } from '../../data/seed'
import { logs as seedLogs, services, traces, type Level, type LogLine, type TimeRange } from '../../data/telemetry'
import { LogsAccess } from './LogsAccess'
import { AppLayout } from '../../layout/AppLayout'

const LEVELS: Level[] = ['ERROR', 'WARN', 'INFO', 'DEBUG']
const PAGE = 50
/** The stream that holds Nginx access lines: picking it opens the Access view. */
const ACCESS_STREAM = '61b7c2d1e0a9'
type View = 'table' | 'stream' | 'patterns' | 'access'

/** Logs explorer: query, level/service filters, volume histogram, live tail, row detail drawer. */
export function Logs() {
  const [params, setParams] = useSearchParams()
  const [range, setRange] = useState<TimeRange>('1h')
  const [custom, setCustom] = useState<DateRange | null>(null)
  const [query, setQuery] = useState(params.get('q') ?? '')
  const [levels, setLevels] = useState<Selection>(new Set(LEVELS))
  const [service, setService] = useState<Key | null>(params.get('service') ?? 'all')
  // Graylog streams: the first one is Graylog's built-in "All messages".
  const [stream, setStream] = useState<Key | null>(params.get('stream') ?? GRAYLOG_STREAMS[0].id)
  const streamInfo = GRAYLOG_STREAMS.find((s) => s.id === stream) ?? GRAYLOG_STREAMS[0]
  const [live, setLive] = useState(false)
  const [view, setView] = useState<View>((params.get('view') as View) ?? (params.get('stream') === ACCESS_STREAM ? 'access' : 'table'))
  const access = view === 'access'
  const [detailTab, setDetailTab] = useState('details')
  const navigate = useNavigate()
  const [lines, setLines] = useState<LogLine[]>(seedLogs)
  const [open, setOpen] = useState<LogLine | null>(null)
  const [limit, setLimit] = useState(PAGE)

  // Live tail: prepend a synthetic line every 1.5 s.
  useEffect(() => {
    if (!live) return
    const r = rng(lines.length + 11)
    const t = setInterval(() => {
      setLines((l) => {
        const base = l[Math.floor(r() * 40)]
        return [{ ...base, id: `live${l.length}`, time: new Date(NOW.getTime() + l.length * 1000) }, ...l]
      })
    }, 1500)
    return () => clearInterval(t)
  }, [live, lines.length])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const lv = levels === 'all' ? new Set(LEVELS) : levels
    // Mock data has no streams; the errors stream keeps ERROR lines so picking it visibly narrows the list.
    const inStream = (l: LogLine) => !streamInfo.title.includes('errors') || l.level === 'ERROR'
    return lines.filter((l) => lv.has(l.level) && inStream(l) && (service === 'all' || !service || l.service === service) && (!q || l.message.toLowerCase().includes(q) || l.traceId.includes(q) || l.service.includes(q)))
  }, [lines, query, levels, service, streamInfo])
  const graylogRequest = `GET /api/search/universal/relative?query=${encodeURIComponent(query.trim() || '*')}&range=3600&limit=${PAGE}&filter=${encodeURIComponent(`streams:${streamInfo.id}`)}`

  // Histogram: 12 buckets stacked by level.
  const buckets = 12
  const hist = LEVELS.map((lv) => {
    const counts = Array(buckets).fill(0) as number[]
    filtered.forEach((l, i) => {
      if (l.level === lv) counts[Math.min(buckets - 1, Math.floor((i / Math.max(1, filtered.length)) * buckets))]++
    })
    return { id: lv, name: lv, data: counts.reverse(), slot: { ERROR: 7, WARN: 3, INFO: 0, DEBUG: 6 }[lv] }
  })

  return (
    <AppLayout crumbs={[{ label: 'Observability', to: '/observability' }, { label: 'Logs' }]}>
      <PageHeader
        pretitle="Observability"
        title="Logs"
        description={`${access ? 'HTTP requests' : `${filtered.length.toLocaleString()} matching lines`} · Graylog stream "${streamInfo.title}", about ${streamInfo.rate.toLocaleString()} msg/s`}
        actions={
          <>
            <TimeRangePicker value={range} onChange={setRange} custom={custom} onCustomChange={setCustom} />
            <Button size="sm" variant="secondary">
              <ArrowDownToLine />
              Export
            </Button>
          </>
        }
      />
      <Card>
        <Card.Content className="flex flex-col gap-4">
          {/* The query bar stays under the app header while you scroll through lines. */}
          <Affix offsetTop={56} className="-mx-3 rounded-2xl px-3 py-2" stuckClassName="bg-surface shadow-overlay">
          <div className="flex flex-wrap items-end gap-3">
            <SearchField
              aria-label="Search logs"
              className="min-w-64 flex-1"
              value={query}
              onChange={(v) => {
                setQuery(v)
                setLimit(PAGE)
                setParams((p) => {
                  if (v) p.set('q', v)
                  else p.delete('q')
                  return p
                })
              }}
            >
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input placeholder='message, trace id or service — e.g. "timeout"' />
                <SearchField.ClearButton />
              </SearchField.Group>
            </SearchField>
            <Select
              aria-label="Graylog stream"
              className="w-64"
              value={stream}
              onChange={(k) => {
                setStream(k)
                if (k === ACCESS_STREAM) setView('access')
                else if (access) setView('table')
                setParams((p) => {
                  if (k && k !== GRAYLOG_STREAMS[0].id) p.set('stream', String(k))
                  else p.delete('stream')
                  return p
                })
              }}
            >
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {GRAYLOG_STREAMS.map((s) => (
                    <ListBox.Item key={s.id} id={s.id} textValue={s.title}>
                      {s.title}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>
            <Select aria-label="Service" className="w-48" value={service} onChange={setService}>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {[{ id: 'all', name: 'All services' }, ...services].map((s) => (
                    <ListBox.Item key={s.id} id={s.id} textValue={s.name}>
                      {s.name}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>
            <QueryInspector query={graylogRequest} language="http" help="Graylog REST search for this stream and query; set it up behind the same proxy as Prometheus." source="mock" label="Graylog request" />
            <Switch isSelected={live} onChange={setLive}>
              <Switch.Content>
                <Switch.Control>
                  <Switch.Thumb />
                </Switch.Control>
                Live tail
              </Switch.Content>
            </Switch>
            {live && (
              <span className="flex items-center gap-2 text-sm" aria-live="polite">
                <StatusDot status="running" label="streaming" size="sm" />
                <TextShimmer>Waiting for new lines…</TextShimmer>
              </span>
            )}
          </div>
          </Affix>
          {!access && (
            <>
          <TagGroup aria-label="Levels" selectionMode="multiple" selectedKeys={levels} onSelectionChange={setLevels} className="flex flex-col items-start gap-2">
            <Label className="text-xs text-muted">Levels</Label>
            <TagGroup.List>
              {LEVELS.map((l) => (
                <Tag key={l} id={l}>
                  {l} · {lines.filter((x) => x.level === l).length}
                </Tag>
              ))}
            </TagGroup.List>
          </TagGroup>
          <BarChart title="Volume" stacked height={140} categories={Array.from({ length: buckets }, (_, i) => `-${(buckets - i) * 5}m`)} series={hist} />
            </>
          )}
          <ToggleButtonGroup aria-label="View" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[view]} onSelectionChange={(k) => setView(String([...k][0]) as View)} className="self-start">
            <ToggleButton id="table">Table</ToggleButton>
            <ToggleButton id="stream">
              <ToggleButtonGroup.Separator />
              Stream
            </ToggleButton>
            <ToggleButton id="patterns">
              <ToggleButtonGroup.Separator />
              Patterns
            </ToggleButton>
            <ToggleButton id="access">
              <ToggleButtonGroup.Separator />
              Access
            </ToggleButton>
          </ToggleButtonGroup>
          {access ? (
            <LogsAccess range={range} query={query} service={String(service ?? 'all')} />
          ) : view === 'patterns' ? (
            <LogPatterns
              lines={filtered}
              onSelect={(p) => {
                // Filter by the longest fixed part of the template, then show the lines.
                setQuery(p.template.split('<*>').map((x) => x.trim()).sort((a, b) => b.length - a.length)[0] ?? '')
                setView('table')
              }}
            />
          ) : view === 'stream' ? (
            <LogViewer
              lines={[...filtered.slice(0, limit)].reverse()}
              highlight={query}
              follow={live}
              maxHeight={560}
              onOpenTrace={(t) => navigate(`/observability/traces/${traces[0]?.id ?? t}`)}
            />
          ) : (
          <Table variant="secondary">
            <Table.ScrollContainer className="max-h-[560px]">
              <Table.Content aria-label="Log lines" className="min-w-[860px]" onRowAction={(k) => {
                setDetailTab('details')
                setOpen(lines.find((l) => l.id === k) ?? null)
              }}>
                <Table.Header>
                  <Table.Column isRowHeader className="w-28">
                    Time
                  </Table.Column>
                  <Table.Column className="w-24">Level</Table.Column>
                  <Table.Column className="w-36">Service</Table.Column>
                  <Table.Column>Message</Table.Column>
                  <Table.Column className="w-28">Trace</Table.Column>
                </Table.Header>
                <Table.Body renderEmptyState={() => <p className="p-8 text-center text-sm text-muted">No lines match these filters.</p>}>
                  {filtered.slice(0, limit).map((l) => (
                    <Table.Row key={l.id} id={l.id}>
                      <Table.Cell className="font-mono text-xs whitespace-nowrap">{fmtTime(l.time)}</Table.Cell>
                      <Table.Cell>
                        <LevelChip level={l.level} />
                      </Table.Cell>
                      <Table.Cell className="text-sm">{l.service}</Table.Cell>
                      <Table.Cell className="font-mono text-xs">{l.message}</Table.Cell>
                      <Table.Cell className="font-mono text-xs text-muted">{l.traceId}</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
          )}
          {!access && (
          <div className="flex items-center justify-between text-sm text-muted">
            <span>
              Showing {Math.min(limit, filtered.length)} of {filtered.length}. Press <Kbd>Enter</Kbd> on a row for details.
            </span>
            {limit < filtered.length && (
              <Button size="sm" variant="secondary" onPress={() => setLimit((n) => n + PAGE)}>
                Load more
              </Button>
            )}
          </div>
          )}
        </Card.Content>
      </Card>

      <EntityDrawer
        isOpen={Boolean(open)}
        onOpenChange={(o) => !o && setOpen(null)}
        kind="Log line"
        icon={<FileText />}
        title={open?.service ?? ''}
        subtitle={open ? `${fmtTime(open.time)} · trace ${open.traceId}` : undefined}
        status={open && <LevelChip level={open.level} />}
        defaultWidth={600}
        selectedTab={detailTab}
        onTabChange={setDetailTab}
        actions={
          open && (
            <Button size="sm" variant="secondary" onPress={() => setQuery(open.traceId)}>
              Filter by trace
            </Button>
          )
        }
        tabs={
          open
            ? [
                {
                  id: 'details',
                  label: 'Details',
                  content: (
                    <div className="flex flex-col gap-4">
                      <p className="font-mono text-sm">{open.message}</p>
                      <DescriptionList
                        columns={1}
                        size="sm"
                        bordered
                        items={[
                          { label: 'Time', value: open.time.toISOString() },
                          { label: 'Trace', value: <span className="font-mono">{open.traceId}</span> },
                          ...Object.entries(open.attributes).map(([k, v]) => ({ label: k, value: <span className="font-mono">{String(v)}</span> })),
                        ]}
                      />
                    </div>
                  ),
                },
                {
                  id: 'context',
                  label: 'Context',
                  content: (() => {
                    // The 5 lines before and after this one from the same service (VictoriaLogs "show context").
                    const same = lines.filter((l) => l.service === open.service).sort((a, b) => a.time.getTime() - b.time.getTime())
                    const at = same.findIndex((l) => l.id === open.id)
                    const around = same.slice(Math.max(0, at - 5), at + 6)
                    return (
                      <div className="flex flex-col gap-2">
                        <p className="text-sm text-muted">5 lines before and after, from {open.service}. The selected line is marked.</p>
                        <ol className="flex flex-col font-mono text-xs" aria-label="Lines around the selected one">
                          {around.map((l) => (
                            <li key={l.id} aria-current={l.id === open.id ? 'true' : undefined} className={`flex gap-3 rounded-md px-2 py-1 ${l.id === open.id ? 'bg-accent-soft text-accent-soft-foreground' : ''}`}>
                              <span className="shrink-0 text-muted">{fmtTime(l.time)}</span>
                              <span className="w-12 shrink-0">{l.level}</span>
                              <span className="min-w-0 break-words">{l.message}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )
                  })(),
                },
                { id: 'raw', label: 'Raw', content: <CodeBlock title="Raw event" language="json" code={JSON.stringify({ ...open, time: open.time.toISOString() }, null, 2)} /> },
              ]
            : undefined
        }
      />
    </AppLayout>
  )
}
