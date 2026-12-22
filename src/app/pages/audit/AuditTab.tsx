import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Chip, Dropdown, Label } from '@heroui/react'
import { ArrowDownToLine, ClockArrowRotateLeft, PersonMagnifier, ShieldCheck } from '@gravity-ui/icons'
import { DataTable, downloadText, toCsv, type DataTableColumn } from '../../../blocks/data-table/component'
import { EntityDrawer } from '../../../blocks/entity-drawer/component'
import { FilterBar } from '../../../blocks/filter-bar/component'
import { BarChart } from '../../../composites/bar-chart/component'
import { CodeBlock } from '../../../composites/code-block/component'
import { DescriptionList } from '../../../composites/description-list/component'
import { KpiGroup } from '../../../composites/kpi-group/component'
import { StatusDot } from '../../../composites/status-dot/component'
import { Widget } from '../../../composites/widget/component'
import { parseQuery, QueryBar, type QueryField } from '../../../domains/observability/query-bar/component'
import { AUDIT_GROUPS, auditGroupOf, bucketsOf, useAccess, type AuditEvent, type AuditResult } from '../../data/access'
import type { TimeRange } from '../../data/telemetry'
import { FilterChip, Who } from './bits'
import { RESULT_DOT, stamp, useUrl } from './util'

const RESULTS: AuditResult[] = ['success', 'denied', 'failed']
const RESULT_NAME: Record<AuditResult, string> = { success: 'Success', denied: 'Denied', failed: 'Failed' }

const valueOf = (e: AuditEvent, key: string): string[] =>
  ({
    actor: [e.actor.name, e.actor.detail],
    action: [e.action],
    object: [e.object],
    result: [e.result],
    ip: [e.ip ?? ''],
    session: [e.sessionId ?? ''],
    is: e.sensitive ? ['sensitive'] : [],
  })[key] ?? []

/** Filters with the same field are alternatives (or); different fields narrow each other (and); "-" excludes. */
function matches(e: AuditEvent, q: ReturnType<typeof parseQuery>) {
  const hit = (key: string, v: string) => valueOf(e, key).some((x) => x.toLowerCase().includes(v.toLowerCase()))
  const wanted = q.filters.filter((f) => !f.negate)
  return (
    q.filters.every((f) => !f.negate || !hit(f.key, f.value)) &&
    wanted.every((f) => wanted.some((g) => g.key === f.key && hit(g.key, g.value))) &&
    (!q.text || `${e.actor.name} ${e.actor.detail} ${e.action} ${e.summary} ${e.object} ${e.ip ?? ''}`.toLowerCase().includes(q.text.toLowerCase()))
  )
}

const plain = (e: AuditEvent) => ({
  id: e.id,
  time: e.at.toISOString(),
  actor: { type: e.actor.type, name: e.actor.name, detail: e.actor.detail },
  action: e.action,
  object: e.object,
  result: e.result,
  context: { ip: e.ip, city: e.place?.city, country: e.place?.country, client: e.device, session: e.sessionId },
  changes: e.changes,
  ...e.fields,
})

/** Who changed what: volume over time, a query bar with field filters, exact times, and the full record in a drawer. */
export function AuditTab({ range }: { range: TimeRange }) {
  const { audit } = useAccess()
  const { params, set } = useUrl()
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [tab, setTab] = useState('details')
  const q = params.get('q') ?? ''
  const at = params.get('at')

  const fields = useMemo<QueryField[]>(() => {
    const uniq = (f: (e: AuditEvent) => string) => [...new Set(audit.map(f))].sort()
    return [
      { key: 'actor', values: uniq((e) => e.actor.name), description: 'Person, API key or system' },
      { key: 'action', values: uniq((e) => e.action), description: 'What was done' },
      { key: 'object', description: 'What it was done to' },
      { key: 'result', values: RESULTS, description: 'success, denied, failed' },
      { key: 'ip', description: 'Address it came from' },
      { key: 'session', description: 'Everything in one session' },
      { key: 'is', values: ['sensitive'], description: 'Permissions, keys, security' },
    ]
  }, [audit])

  const buckets = useMemo(() => bucketsOf(range), [range])
  const parsed = useMemo(() => parseQuery(q, fields), [q, fields])
  const matching = useMemo(() => audit.filter((e) => buckets.indexOf(e.at) >= 0 && matches(e, parsed)), [audit, buckets, parsed])
  const picked = at && buckets.labels.includes(at) ? at : null
  // Counts leave the group itself out, so each says what a press would show.
  const countable = picked ? matching.filter((e) => buckets.labels[buckets.indexOf(e.at)] === picked) : matching
  const inGroup = (id: string) => countable.filter((e) => auditGroupOf(e.action) === id).length
  const groups = [...AUDIT_GROUPS, ...(audit.some((e) => auditGroupOf(e.action) === 'other') ? [{ id: 'other', label: 'Other' }] : [])]
  const group = groups.find((g) => g.id === params.get('group'))?.id ?? 'all'
  const inQuery = group === 'all' ? matching : matching.filter((e) => auditGroupOf(e.action) === group)
  const rows = picked ? inQuery.filter((e) => buckets.labels[buckets.indexOf(e.at)] === picked) : inQuery
  const volume = RESULTS.map((r) => {
    const data = buckets.labels.map(() => 0)
    for (const e of inQuery) if (e.result === r) data[buckets.indexOf(e.at)]++
    return { id: r, name: RESULT_NAME[r], data, color: { success: 'var(--accent)', denied: 'var(--warning)', failed: 'var(--danger)' }[r] }
  })

  // The bar keeps text it is typing to itself; a new key makes it pick up a query set from elsewhere.
  const [outside, setOutside] = useState(0)
  const search = (next: string) => {
    set({ q: next, at: null })
    setPage(1)
  }
  const jump = (next: string) => {
    set({ q: next, at: null, event: null, group: null })
    setPage(1)
    setOutside((n) => n + 1)
  }
  const token = (key: string, v: string) => `${key}:${/\s/.test(v) ? `"${v}"` : v}`

  const open = audit.find((e) => e.id === params.get('event'))
  const exportAs = (kind: 'csv' | 'json') =>
    kind === 'json'
      ? downloadText(JSON.stringify(rows.map(plain), null, 2), 'audit-log.json', 'application/json')
      : downloadText(
          toCsv(rows, [
            { header: 'time', value: (e) => e.at.toISOString() },
            { header: 'actor', value: (e) => e.actor.name },
            { header: 'actor_type', value: (e) => e.actor.type },
            { header: 'action', value: (e) => e.action },
            { header: 'object', value: (e) => e.object },
            { header: 'result', value: (e) => e.result },
            { header: 'ip', value: (e) => e.ip },
            { header: 'session', value: (e) => e.sessionId },
          ]),
          'audit-log.csv',
        )

  const columns: DataTableColumn<AuditEvent>[] = [
    { id: 'at', header: 'Time', width: 150, sortValue: (e) => e.at.getTime(), cell: (e) => <time dateTime={e.at.toISOString()} className="font-mono text-xs whitespace-nowrap tabular-nums">{stamp(e.at)}</time> },
    { id: 'actor', header: 'Who', sortValue: (e) => e.actor.name, cell: (e) => <Who {...e.actor} detail={e.actor.type === 'user' ? undefined : e.actor.detail} /> },
    {
      id: 'what',
      header: 'What',
      isRowHeader: true,
      sortValue: (e) => e.action,
      cell: (e) => (
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-sm">
            {e.summary} <span className="font-medium">{e.object}</span>
          </span>
          <span className="flex items-center gap-2 font-mono text-xs text-muted">
            {e.action}
            {e.sensitive && (
              <Chip size="sm" variant="soft" color="warning" className="font-sans">
                Sensitive
              </Chip>
            )}
          </span>
        </span>
      ),
    },
    { id: 'result', header: 'Result', sortValue: (e) => e.result, cell: (e) => <StatusDot status={RESULT_DOT[e.result]} label={RESULT_NAME[e.result]} size="sm" pulse={false} /> },
    {
      id: 'from',
      header: 'From',
      sortValue: (e) => e.ip ?? '',
      cell: (e) =>
        e.ip ? (
          <span className="flex flex-col">
            <span className="font-mono text-xs">{e.ip}</span>
            <span className="text-xs text-muted">{e.place?.city ?? e.device}</span>
          </span>
        ) : (
          <span className="text-muted">–</span>
        ),
    },
  ]

  return (
    <>
      <KpiGroup
        aria-label="Audit log summary"
        items={[
          { id: 'all', label: 'Events', value: rows.length },
          { id: 'people', label: 'People and keys', value: new Set(rows.map((e) => e.actor.name)).size },
          { id: 'bad', label: 'Denied or failed', value: rows.filter((e) => e.result !== 'success').length, tone: rows.some((e) => e.result !== 'success') ? 'warning' : 'default' },
          { id: 'sensitive', label: 'Sensitive changes', value: rows.filter((e) => e.sensitive).length, caption: 'permissions, keys, security' },
        ]}
      />
      <QueryBar
        key={outside}
        aria-label="Filter the audit log"
        fields={fields}
        defaultValue={q}
        placeholder="Search, or filter: actor:ci-pipeline  -action:deploy.created  result:denied"
        onSubmit={search}
        onChange={search}
      />
      <FilterBar
        segments={{
          'aria-label': 'Kind of action',
          value: group,
          onChange: (v) => {
            set({ group: v === 'all' ? null : v })
            setPage(1)
          },
          options: [{ id: 'all', label: 'All', count: countable.length }, ...groups.map((g) => ({ id: g.id, label: g.label, count: inGroup(g.id) }))],
        }}
      />
      <Widget
        title="Events over time"
        description="Press a bar to see only that moment."
        actions={picked && <FilterChip label={`Showing ${picked} only`} onClear={() => set({ at: null })}>From {picked}</FilterChip>}
      >
        <BarChart
          aria-label="Events over time"
          stacked
          height={150}
          categories={buckets.labels}
          series={volume}
          selected={picked}
          onSelect={(c) => {
            set({ at: c === picked ? null : c })
            setPage(1)
          }}
        />
      </Widget>
      <DataTable
        aria-label="Audit events"
        columns={columns}
        rows={rows}
        getRowId={(e) => e.id}
        getRowLabel={(e) => `${e.actor.name} ${e.summary} ${e.object}`}
        defaultSort={{ column: 'at', direction: 'descending' }}
        pageSize={15}
        page={page}
        onPageChange={setPage}
        minWidth={900}
        onRowAction={(e) => {
          setTab('details')
          set({ event: e.id })
        }}
        emptyState={<p className="p-8 text-center text-sm text-muted">No events match. Try a longer time range or fewer filters.</p>}
        toolbar={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-sm text-muted">
              <ShieldCheck className="size-4" aria-hidden />
              Read-only. Events are kept for 400 days.
            </p>
            <Dropdown>
              <Button size="sm" variant="secondary" isDisabled={!rows.length}>
                <ArrowDownToLine />
                Export
              </Button>
              <Dropdown.Popover placement="bottom end">
                <Dropdown.Menu aria-label="Export format" onAction={(k) => exportAs(k as 'csv' | 'json')}>
                  <Dropdown.Item id="csv" textValue="CSV">
                    <Label>CSV for spreadsheets</Label>
                  </Dropdown.Item>
                  <Dropdown.Item id="json" textValue="JSON">
                    <Label>JSON with every field</Label>
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          </div>
        }
      />

      <EntityDrawer
        isOpen={Boolean(open)}
        onOpenChange={(o) => !o && set({ event: null })}
        kind="Audit event"
        icon={<ShieldCheck />}
        title={open?.action ?? ''}
        subtitle={open && `${open.actor.name} ${open.summary} ${open.object}`}
        status={open && <StatusDot status={RESULT_DOT[open.result]} label={RESULT_NAME[open.result]} size="sm" pulse={false} />}
        defaultWidth={620}
        selectedTab={tab}
        onTabChange={setTab}
        actions={
          open && (
            <>
              {open.sessionId && (
                <Button size="sm" variant="secondary" onPress={() => navigate(`/audit/sessions/${open.sessionId}`)}>
                  <ClockArrowRotateLeft />
                  Open the session
                </Button>
              )}
              <Button size="sm" variant="secondary" onPress={() => jump(token('actor', open.actor.name))}>
                <PersonMagnifier />
                More by {open.actor.name}
              </Button>
            </>
          )
        }
        tabs={
          open
            ? [
                {
                  id: 'details',
                  label: 'Details',
                  content: (
                    <div className="flex flex-col gap-6">
                      {open.changes && (
                        <section aria-labelledby="ch" className="flex flex-col gap-2">
                          <h3 id="ch" className="text-sm font-medium">
                            What changed
                          </h3>
                          <table className="w-full text-sm">
                            <thead className="text-xs text-muted">
                              <tr>
                                {['Field', 'Before', 'After'].map((h) => (
                                  <th key={h} scope="col" className="py-1 pe-3 text-start font-medium">
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {open.changes.map((c) => (
                                <tr key={c.field} className="border-t border-separator">
                                  <th scope="row" className="py-1.5 pe-3 text-start font-mono text-xs font-normal">
                                    {c.field}
                                  </th>
                                  <td className="py-1.5 pe-3 text-muted">{c.from ?? 'not set'}</td>
                                  <td className="py-1.5 font-medium">{c.to ?? 'removed'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </section>
                      )}
                      {/* Fields every event has on one side, fields of this kind of event on the other (Graylog's layout). */}
                      <div className="grid gap-6 sm:grid-cols-2">
                        <DescriptionList
                          title="Every event"
                          columns={1}
                          size="sm"
                          layout="vertical"
                          items={[
                            { label: 'Time (UTC)', value: <span className="font-mono text-xs">{open.at.toISOString()}</span> },
                            { label: 'Who', value: `${open.actor.name} (${open.actor.detail})` },
                            { label: 'IP address', value: <span className="font-mono text-xs">{open.ip ?? '–'}</span> },
                            { label: 'Location', value: open.place ? `${open.place.city}, ${open.place.country}` : '–' },
                            { label: 'Client', value: open.device ?? '–' },
                          ]}
                        />
                        <DescriptionList
                          title="This kind of event"
                          columns={1}
                          size="sm"
                          layout="vertical"
                          items={[
                            { label: 'Object', value: open.object },
                            { label: 'Session', value: <span className="font-mono text-xs">{open.sessionId ?? '–'}</span> },
                            ...Object.entries(open.fields ?? {}).map(([k, v]) => ({ label: k.replace(/_/g, ' '), value: v })),
                          ]}
                        />
                      </div>
                    </div>
                  ),
                },
                { id: 'raw', label: 'Raw', content: <CodeBlock title="Event" language="json" code={JSON.stringify(plain(open), null, 2)} /> },
              ]
            : undefined
        }
      />
    </>
  )
}
