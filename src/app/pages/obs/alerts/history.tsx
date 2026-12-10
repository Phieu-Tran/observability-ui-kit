// Alert state history (Grafana 11 "central alert history"): transitions of Prometheus' ALERTS series over time,
// a count per hour on top, the transitions below; a label narrows both.
import { useState } from 'react'
import { Button, Chip, SearchField } from '@heroui/react'
import { ArrowRight } from '@gravity-ui/icons'
import { DataTable } from '../../../../blocks/data-table/component'
import { BarChart } from '../../../../composites/bar-chart/component'
import { StatusDot } from '../../../../composites/status-dot/component'
import { QueryInspector } from '../../../../domains/observability/query-inspector/component'
import { HISTORY_QUERY, TRANSITIONS, type AlertState, type Transition } from '../../../data/alertmanager'
import { NOW } from '../../../data/seed'

const STATE: Record<AlertState, { dot: 'error' | 'warning' | 'info'; label: string }> = {
  firing: { dot: 'error', label: 'Firing' },
  pending: { dot: 'warning', label: 'Pending' },
  normal: { dot: 'info', label: 'Normal' },
}

const hhmm = (d: Date) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

/** Free text, or label=value pairs that must all match. */
function filterBy(q: string) {
  const pairs = [...q.matchAll(/(\w+)=("[^"]*"|\S+)/g)].map((m) => [m[1], m[2].replace(/"/g, '')] as const)
  const text = q.replace(/(\w+)=("[^"]*"|\S+)/g, '').trim().toLowerCase()
  return (t: Transition) =>
    pairs.every(([k, v]) => (k === 'alertname' ? t.alertname : t.labels[k]) === v) && (!text || `${t.alertname} ${Object.values(t.labels).join(' ')}`.toLowerCase().includes(text))
}

export function AlertHistory() {
  const [q, setQ] = useState('')
  const list = TRANSITIONS.filter(filterBy(q))
  // 24 hourly buckets, oldest first, counted by the state entered.
  const hours = Array.from({ length: 24 }, (_, i) => new Date(NOW.getTime() - (23 - i) * 3_600_000))
  const bucket = (t: Transition) => 23 - Math.floor((NOW.getTime() - t.at.getTime()) / 3_600_000)
  const count = (to: AlertState) => hours.map((_, i) => list.filter((t) => t.to === to && bucket(t) === i).length)
  const pill = (k: string, v: string, bare = false) => (
    <Button key={k} size="sm" variant="ghost" className={`h-6 min-w-0 px-1.5 font-mono ${bare ? 'text-[13px]' : 'text-[11px]'}`} onPress={() => setQ(`${k}=${v}`)} aria-label={`Show only ${k}=${v}`}>
      <span className="truncate">
        {!bare && <span className="text-muted">{k}=</span>}
        {v}
      </span>
    </Button>
  )

  return (
    <div className="flex flex-col gap-4">
      <BarChart
        title="State changes per hour"
        description={q ? `Only ${q}` : 'Every alert, last 24 hours'}
        categories={hours.map((h) => `${String(h.getHours()).padStart(2, '0')}h`)}
        stacked
        height={180}
        actions={<QueryInspector query={HISTORY_QUERY} help="One series per alert and state; a change of state is a transition." source="mock" label="Query for alert history" />}
        series={[
          { id: 'firing', name: 'to firing', data: count('firing'), color: 'var(--danger)' },
          { id: 'pending', name: 'to pending', data: count('pending'), color: 'var(--warning)' },
          { id: 'normal', name: 'back to normal', data: count('normal'), color: 'color-mix(in srgb, var(--accent) 55%, var(--surface))' },
        ]}
      />
      <DataTable
        aria-label="State changes"
        rows={list}
        getRowId={(t) => t.id}
        getRowLabel={(t) => `${t.alertname} ${t.from} to ${t.to}`}
        defaultSort={{ column: 'at', direction: 'descending' }}
        minWidth={820}
        pageSize={12}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <SearchField aria-label="Filter state changes" value={q} onChange={setQ} className="w-80">
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input placeholder="alertname=RedisMemoryHigh or any text" />
                <SearchField.ClearButton />
              </SearchField.Group>
            </SearchField>
            {q && (
              <Chip size="sm" variant="soft">
                {list.length} changes
              </Chip>
            )}
          </div>
        }
        columns={[
          { id: 'at', header: 'Time', sortValue: (t) => t.at.getTime(), cell: (t) => <span className="text-sm text-muted tabular-nums">{hhmm(t.at)}</span> },
          { id: 'alert', header: 'Alert', isRowHeader: true, sortValue: (t) => t.alertname, cell: (t) => pill('alertname', t.alertname, true) },
          {
            id: 'change',
            header: 'Change',
            cell: (t) => (
              <span className="flex items-center gap-1.5">
                <StatusDot status={STATE[t.from].dot} label={STATE[t.from].label} size="sm" pulse={false} />
                <ArrowRight className="size-3 text-muted" aria-label="to" />
                <StatusDot status={STATE[t.to].dot} label={STATE[t.to].label} size="sm" pulse={false} />
              </span>
            ),
          },
          { id: 'value', header: 'Value', align: 'end', cell: (t) => <span className="font-mono text-[13px] tabular-nums">{t.value}</span> },
          { id: 'labels', header: 'Labels', cell: (t) => <span className="flex flex-wrap gap-0.5">{Object.entries(t.labels).map(([k, v]) => pill(k, v))}</span> },
        ]}
      />
    </div>
  )
}
