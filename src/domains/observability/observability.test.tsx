import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { CompositeDoc } from '../../composites/types'
import { AlertList, AlertRuleForm } from './alert-list/component'
import { IncidentTimeline } from './incident-timeline/component'
import { LatencyHeatmap } from './latency-heatmap/component'
import { LogViewer } from './log-viewer/component'
import { MetricCard } from './metric-card/component'
import { parseQuery, QueryBar } from './query-bar/component'
import { ServiceHealthList } from './service-health-list/component'
import { TraceWaterfall } from './trace-waterfall/component'

// Every observability demo must render, like the composites.
const docs = import.meta.glob<{ doc: CompositeDoc }>('./*/doc.tsx', { eager: true })

describe('observability demos', () => {
  for (const [path, { doc }] of Object.entries(docs)) {
    describe(doc.name, () => {
      it('has complete showcase metadata', () => {
        expect(path).toContain(`/${doc.slug}/`)
        expect(doc.group).toBe('Observability')
        expect(doc.demos.length).toBeGreaterThan(1)
        expect(doc.a11y.length).toBeGreaterThan(0)
      })
      for (const d of doc.demos) {
        it(`renders demo “${d.title}”`, () => {
          const { container, unmount } = render(<d.Demo />)
          expect(container.firstChild).not.toBeNull()
          unmount()
        })
      }
    })
  }
})

const FIELDS = [
  { key: 'service', values: ['checkout', 'billing'] },
  { key: 'level', values: ['error', 'debug'] },
]

describe('QueryBar', () => {
  it('parses filters, negation, quotes and free text', () => {
    expect(parseQuery('service:checkout -level:debug msg:"x y" timeout', [...FIELDS, { key: 'msg' }])).toEqual({
      filters: [
        { key: 'service', value: 'checkout', negate: false },
        { key: 'level', value: 'debug', negate: true },
        { key: 'msg', value: 'x y', negate: false },
      ],
      text: 'timeout',
    })
    expect(parseQuery('unknown:thing', FIELDS)).toEqual({ filters: [], text: 'unknown:thing' })
  })

  it('suggests values after "key:", commits filters as tags and submits', async () => {
    const onSubmit = vi.fn()
    render(<QueryBar fields={FIELDS} onSubmit={onSubmit} />)
    const box = screen.getByRole('combobox', { name: 'Query' })
    await userEvent.type(box, 'service:')
    expect(within(screen.getByRole('listbox', { name: 'Suggestions' })).getAllByRole('option').map((o) => o.textContent)).toEqual(['checkout', 'billing'])
    await userEvent.keyboard('{ArrowDown}{Tab}')
    expect(screen.getByRole('row', { name: /service billing/ })).toBeInTheDocument()
    await userEvent.type(box, 'timeout{Enter}')
    expect(onSubmit).toHaveBeenLastCalledWith('service:billing timeout', { filters: [{ key: 'service', value: 'billing', negate: false }], text: 'timeout' })
  })
})

describe('MetricCard', () => {
  it('derives the status from thresholds, respecting invert', () => {
    render(
      <>
        <MetricCard label="p95" value={520} unit="ms" invert thresholds={{ warning: 300, critical: 500 }} />
        <MetricCard label="Apdex" value={0.93} thresholds={{ warning: 0.95, critical: 0.8 }} />
      </>,
    )
    expect(screen.getByText('Critical')).toBeInTheDocument()
    expect(screen.getByText('Warning')).toBeInTheDocument()
  })
})

describe('LatencyHeatmap', () => {
  it('summarises totals and the slow share', () => {
    render(<LatencyHeatmap title="lat" columns={['a', 'b']} buckets={['fast', 'mid', 'slow']} counts={[[8, 1, 1], [6, 2, 2]]} />)
    expect(screen.getByRole('img', { name: 'lat: 20 requests over 2 intervals, 15.0% slower than mid' })).toBeInTheDocument()
  })
})

describe('IncidentTimeline', () => {
  it('computes time to acknowledge and resolve', () => {
    const t = (m: number) => new Date(2026, 0, 1, 10, m)
    render(
      <IncidentTimeline
        events={[
          { id: '1', kind: 'detected', time: t(0), title: 'Down' },
          { id: '2', kind: 'acknowledged', time: t(4), title: 'Ack' },
          { id: '3', kind: 'resolved', time: t(30), title: 'Fixed' },
        ]}
      />,
    )
    expect(screen.getByText('Time to acknowledge').nextElementSibling).toHaveTextContent('4 min')
    expect(screen.getByText('Time to resolve').nextElementSibling).toHaveTextContent('30 min')
    expect(within(screen.getByRole('list', { name: 'Incident timeline' })).getAllByRole('listitem')).toHaveLength(3)
  })
})

describe('TraceWaterfall', () => {
  it('lists spans in tree order and selects with the keyboard', async () => {
    const onSelect = vi.fn()
    render(
      <TraceWaterfall
        onSelect={onSelect}
        spans={[
          { id: 'c', parent: 'a', service: 'db', name: 'query', start: 20, duration: 5 },
          { id: 'a', service: 'api', name: 'GET /', start: 0, duration: 50 },
          { id: 'b', parent: 'a', service: 'auth', name: 'verify', start: 2, duration: 8, error: true },
        ]}
      />,
    )
    const options = within(screen.getByRole('listbox', { name: 'Spans' })).getAllByRole('option')
    expect(options.map((o) => o.getAttribute('aria-label') ?? o.textContent)).toEqual([expect.stringMatching(/GET/), expect.stringMatching(/verify/), expect.stringMatching(/query/)])
    await userEvent.click(options[1])
    expect(onSelect).toHaveBeenCalledWith('b')
  })
})

describe('LogViewer', () => {
  it('expands a line to show attributes and opens its trace', async () => {
    const onOpenTrace = vi.fn()
    render(<LogViewer lines={[{ id: '1', time: new Date(2026, 0, 1, 10, 0, 0), level: 'ERROR', service: 'billing', message: 'upstream 502', traceId: 't1', attributes: { host: 'node-1' } }]} highlight="502" onOpenTrace={onOpenTrace} />)
    expect(screen.getByRole('log', { name: 'Log lines' })).toBeInTheDocument()
    expect(screen.getByText('502', { selector: 'mark' })).toBeInTheDocument()
    const row = screen.getByRole('button', { expanded: false })
    await userEvent.click(row)
    expect(row).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('node-1')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Open trace t1' }))
    expect(onOpenTrace).toHaveBeenCalledWith('t1')
  })
})

describe('ServiceHealthList and AlertList', () => {
  it('puts the worst service first', () => {
    render(
      <ServiceHealthList
        services={[
          { id: 'ok', name: 'ok-svc', status: 'operational', uptime: 99.9, p95: 50, errorRate: 0.1 },
          { id: 'down', name: 'down-svc', status: 'outage', uptime: 98, p95: 0, errorRate: 100 },
        ]}
      />,
    )
    expect(within(screen.getByRole('listbox', { name: 'Services' })).getAllByRole('option')[0]).toHaveTextContent('down-svc')
  })

  it('acknowledges an alert and summarises a rule', async () => {
    const onChange = vi.fn()
    render(
      <>
        <AlertList now={Date.UTC(2026, 0, 1, 10, 10)} onChange={onChange} alerts={[{ id: 'a', title: 'Disk full', description: 'node-7', severity: 'warning', service: 'hosts', firedAt: new Date(Date.UTC(2026, 0, 1, 10, 0)), state: 'firing', rule: 'disk > 85%' }]} />
        <AlertRuleForm value={{ metric: 'cpu_used', op: '>', threshold: 90, window: '5m', severity: 'critical', channels: [] }} onChange={() => {}} />
      </>,
    )
    expect(screen.getByText(/fired 10 min ago/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Acknowledge' }))
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ id: 'a', state: 'acknowledged' }))
    expect(screen.getByText('cpu_used > 90 for 5m → critical · nobody notified')).toBeInTheDocument()
  })
})
