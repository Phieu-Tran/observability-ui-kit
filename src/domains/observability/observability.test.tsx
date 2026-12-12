import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { CompositeDoc } from '../../composites/types'
import { AlertGroup, commonLabels, since } from './alert-group/component'
import { AlertList, AlertRuleForm } from './alert-list/component'
import { forecast, ForecastChart } from './forecast-chart/component'
import { MetricCorrelations, rankChanges } from './metric-correlations/component'
import { BreakdownGrid } from './breakdown-grid/component'
import { CompareSelection } from './compare-selection/component'
import { MetricPicker } from './metric-picker/component'
import { QueryInspector } from './query-inspector/component'
import { SeverityBadge, SeverityFilter } from './severity/component'
import { Honeycomb } from './honeycomb/component'
import { filterHostNav, HostNavigator } from './host-navigator/component'
import { ServiceLogo, serviceInfo } from './service-logo/component'
import { ServicePicker } from './service-picker/component'
import { IncidentTimeline } from './incident-timeline/component'
import { LatencyHeatmap } from './latency-heatmap/component'
import { findPatterns, templateOf } from './log-patterns/component'
import { LogViewer } from './log-viewer/component'
import { ResourceTimeline } from './resource-timeline/component'
import { ServiceMap } from './service-map/component'
import { MetricCard } from './metric-card/component'
import { parseQuery, QueryBar } from './query-bar/component'
import { ServiceHealthList } from './service-health-list/component'
import { TimeSeriesChart } from './time-series-chart/component'
import { TraceWaterfall, treeOrder } from './trace-waterfall/component'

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
  it('draws spans whose parent is missing as marked roots, and survives cycles', () => {
    const rows = treeOrder([
      { id: 'a', service: 'api', name: 'GET /', start: 0, duration: 50 },
      { id: 'b', parent: 'gone', service: 'db', name: 'query', start: 10, duration: 5 },
      { id: 'x', parent: 'y', service: 'q', name: 'x', start: 1, duration: 1 },
      { id: 'y', parent: 'x', service: 'q', name: 'y', start: 2, duration: 1 },
    ])
    expect(rows.map((r) => r.s.id).sort()).toEqual(['a', 'b', 'x', 'y'])
    expect(rows.find((r) => r.s.id === 'b')).toMatchObject({ d: 0, orphan: true })
    render(<TraceWaterfall spans={[{ id: 'b', parent: 'gone', service: 'db', name: 'query', start: 10, duration: 5 }]} />)
    expect(screen.getByRole('option', { name: /parent missing/ })).toBeInTheDocument()
  })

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
    expect(screen.getByText(/fired 10 min\.? ago/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Acknowledge' }))
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ id: 'a', state: 'acknowledged' }))
    expect(screen.getByText('cpu_used > 90 for 5m → critical · nobody notified')).toBeInTheDocument()
  })
})

describe('Honeycomb', () => {
  const items = [
    { id: 'a', label: 'web-01', status: 'ok' as const },
    { id: 'b', label: 'web-02', status: 'critical' as const, detail: 'CPU 97%' },
    { id: 'c', label: 'web-03', status: 'warning' as const },
  ]

  it('puts the worst first, names each cell with its status and counts per status', () => {
    render(<Honeycomb aria-label="Fleet" items={items} />)
    const cells = within(screen.getByRole('group', { name: 'Fleet' })).getAllByRole('button')
    expect(cells.map((c) => c.getAttribute('aria-label'))).toEqual(['web-02: Critical, CPU 97%', 'web-03: Warning', 'web-01: OK'])
    expect(within(screen.getByRole('list', { name: 'Count by status' })).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['Critical1', 'Warning1', 'OK1'])
  })

  it('moves with arrow keys (one tab stop) and selects on Enter', async () => {
    const onSelect = vi.fn()
    render(<Honeycomb aria-label="Fleet" items={items} onSelect={onSelect} />)
    const cells = within(screen.getByRole('group', { name: 'Fleet' })).getAllByRole('button')
    expect(cells.filter((c) => c.tabIndex === 0)).toHaveLength(1)
    await userEvent.tab()
    expect(cells[0]).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    expect(cells[1]).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledWith('c')
  })
})

describe('Honeycomb groups', () => {
  const items = [
    { id: 'a', label: 'web-01', status: 'ok' as const, group: 'blue' },
    { id: 'b', label: 'web-02', status: 'ok' as const, group: 'blue' },
    { id: 'c', label: 'db-01', status: 'critical' as const, group: 'red' },
    { id: 'd', label: 'db-02', status: 'ok' as const, group: 'red' },
  ]

  it('draws one labelled block per group, worst group first', async () => {
    const onSelectGroup = vi.fn()
    render(<Honeycomb aria-label="Fleet" items={items} onSelectGroup={onSelectGroup} />)
    const fleet = screen.getByRole('group', { name: 'Fleet' })
    expect(within(fleet).getAllByRole('region').map((r) => r.getAttribute('aria-label'))).toEqual(['red', 'blue'])
    expect(within(screen.getByRole('group', { name: 'Fleet: red' })).getAllByRole('button')).toHaveLength(2)
    await userEvent.click(screen.getByRole('button', { name: 'Show the hosts of red: Critical, 1 of 2 with problems' }))
    expect(onSelectGroup).toHaveBeenCalledWith('red')
  })

  it('rolls each group into one cell past rollupAbove', async () => {
    const onSelectGroup = vi.fn()
    render(<Honeycomb aria-label="Fleet" items={items} rollupAbove={3} onSelectGroup={onSelectGroup} />)
    expect(screen.queryByRole('button', { name: /^web-01/ })).toBeNull()
    expect(screen.getByText('4 hosts in 2 groups. Pick a group to see its hosts.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'blue: OK, 0 of 2 with problems' }))
    expect(onSelectGroup).toHaveBeenCalledWith('blue')
  })

  it('stays flat with grouped={false}', () => {
    render(<Honeycomb aria-label="Fleet" items={items} grouped={false} />)
    expect(within(screen.getByRole('group', { name: 'Fleet' })).getAllByRole('button')).toHaveLength(4)
    expect(screen.queryByRole('region')).toBeNull()
  })
})

describe('HostNavigator', () => {
  const tree = [
    { id: 'sgp', label: 'Singapore', children: [{ id: 'h1', label: 'h1', status: 'ok' as const }, { id: 'h2', label: 'h2', status: 'critical' as const }] },
    { id: 'fra', label: 'Frankfurt', children: [{ id: 'h3', label: 'h3', status: 'ok' as const }] },
  ]

  it('rolls the worst status up to each group', () => {
    render(<HostNavigator aria-label="Hosts" items={tree} />)
    expect(screen.getByRole('treeitem', { name: 'Singapore, Critical, 1 of 2 with problems' })).toBeInTheDocument()
    expect(screen.getByRole('treeitem', { name: 'Frankfurt, OK, 0 of 1 with problems' })).toBeInTheDocument()
  })

  it('hides healthy groups and hosts with problemsOnly, and reports the selection', async () => {
    const onSelect = vi.fn()
    render(<HostNavigator aria-label="Hosts" items={tree} problemsOnly onSelect={onSelect} />)
    expect(screen.queryByRole('treeitem', { name: /Frankfurt/ })).toBeNull()
    expect(screen.queryByRole('treeitem', { name: /^h1/ })).toBeNull()
    await userEvent.click(screen.getByText('h2'))
    expect(onSelect).toHaveBeenCalledWith('h2')
  })

  it('finds a host by an IP or alias in keywords and shows which one matched', () => {
    const withIps = [{ id: 'sgp', label: 'Singapore', children: [{ id: 'h1', label: 'h1', status: 'ok' as const, keywords: ['10.0.0.1'] }, { id: 'h2', label: 'h2', status: 'critical' as const, keywords: ['10.0.0.2', 'db-replica'] }] }]
    expect([...filterHostNav(withIps, 'replica').hostIds]).toEqual(['h2'])
    render(<HostNavigator aria-label="Hosts" items={withIps} query="10.0.0.2" />)
    expect(screen.getByRole('treeitem', { name: /^h2/ })).toHaveTextContent('10.0.0.2')
    expect(screen.queryByRole('treeitem', { name: /^h1/ })).toBeNull()
  })

  it('finds hosts by name or group, opens down to them, and says when nothing matches', () => {
    expect([...filterHostNav(tree, 'H2').hostIds]).toEqual(['h2'])
    expect([...filterHostNav(tree, 'frank').hostIds]).toEqual(['h3'])
    expect(filterHostNav(tree, 'h2').expanded).toEqual(['sgp'])
    const { rerender } = render(<HostNavigator aria-label="Hosts" items={tree} query="h2" />)
    expect(screen.getByRole('treeitem', { name: /^h2/ })).toBeInTheDocument()
    expect(screen.queryByRole('treeitem', { name: /^h1/ })).toBeNull()
    expect(screen.queryByRole('treeitem', { name: /Frankfurt/ })).toBeNull()
    rerender(<HostNavigator aria-label="Hosts" items={tree} query="nope" />)
    expect(screen.getByRole('status')).toHaveTextContent('No host matches “nope”')
    rerender(<HostNavigator aria-label="Hosts" items={tree} />)
    expect(screen.getByRole('treeitem', { name: /Frankfurt/ })).toBeInTheDocument()
  })
})

describe('ServiceLogo', () => {
  it('knows services by their usual job names, first match wins', () => {
    expect(['pg_exporter', 'postgres', 'rabbitmq_prometheus', 'ingress-nginx', 'kube-state-metrics', 'node', 'wmi', 'opensips', 'my-app'].map((n) => serviceInfo(n).label)).toEqual([
      'PostgreSQL', 'PostgreSQL', 'RabbitMQ', 'NGINX', 'Kubernetes', 'Linux', 'Windows', 'opensips', 'my-app',
    ])
    expect(serviceInfo('my-app')).toEqual({ id: 'my-app', label: 'my-app', category: 'other', known: false })
    expect(serviceInfo('opensips')).toEqual({ id: 'opensips', label: 'opensips', category: 'voip', known: true })
  })

  it('is decorative unless it has a label, and spells unknown names', () => {
    const { container } = render(
      <>
        <ServiceLogo name="redis" />
        <ServiceLogo name="redis" label="Redis" />
        <ServiceLogo name="zz-custom" />
      </>,
    )
    expect(screen.getAllByRole('img', { hidden: false })).toHaveLength(1)
    expect(screen.getByRole('img', { name: 'Redis' })).toBeInTheDocument()
    expect(container.textContent).toBe('zz')
  })
})

describe('ServicePicker', () => {
  const options = [
    { id: 'node', count: 300 },
    { id: 'postgres', count: 13, problems: 1 },
    { id: 'redis', count: 29 },
    { id: 'ingress-nginx', count: 33 },
    { id: 'nginx-vts', count: 8 },
    { id: 'opensips', count: 9 },
  ]

  it('shows problems first as buttons and the rest behind a searchable "more" list grouped by kind', async () => {
    const onChange = vi.fn()
    render(<ServicePicker aria-label="Job" options={options} value={null} onChange={onChange} maxVisible={3} />)
    const group = screen.getByRole('radiogroup', { name: 'Job' })
    expect(within(group).getAllByRole('radio').map((b) => b.textContent)).toEqual(['All services', 'PostgreSQL13, 1 down', 'Linux300', 'ingress-nginx33'])
    await userEvent.click(screen.getByRole('button', { name: 'Show 3 more services' }))
    const list = await screen.findByRole('listbox', { name: 'Job' })
    expect(within(list).getByText('Web and proxies')).toBeInTheDocument()
    await userEvent.type(screen.getByRole('searchbox', { name: 'Find a service' }), 'sip')
    await userEvent.click(within(screen.getByRole('listbox', { name: 'Job' })).getByRole('option', { name: /opensips/ }))
    expect(onChange).toHaveBeenCalledWith('opensips')
  })

  it('always shows the picked service', () => {
    render(<ServicePicker aria-label="Job" options={options} value="opensips" onChange={() => {}} maxVisible={2} />)
    expect(screen.getByRole('radio', { name: /opensips/ })).toBeChecked()
  })
})

describe('ResourceTimeline', () => {
  it('reads each lane as a sentence and lets a lane be selected', async () => {
    const onSelect = vi.fn()
    render(
      <ResourceTimeline
        aria-label="Pods"
        range={[-60, 0]}
        formatTime={(t) => (t ? `${-t}m` : 'now')}
        onSelect={onSelect}
        markers={[{ at: -30, label: 'deploy' }]}
        lanes={[{ id: 'p1', label: 'pod-1', segments: [{ from: -60, to: -10, state: 'Running', tone: 'accent' }, { from: -10, to: 0, state: 'Failed', tone: 'danger' }] }]}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'pod-1: Running 60m to 10m, Failed 10m to now' }))
    expect(onSelect).toHaveBeenCalledWith('p1')
    expect(within(screen.getByRole('list', { name: 'Changes' })).getByText('deploy')).toBeInTheDocument()
  })
})

describe('ServiceMap', () => {
  const nodes = [
    { id: 'gw', label: 'gateway', status: 'ok' as const },
    { id: 'a', label: 'a', status: 'critical' as const, metric: '100% errors' },
    { id: 'b', label: 'b', status: 'ok' as const },
    { id: 'c', label: 'c', status: 'ok' as const },
    { id: 'x', label: 'cards', status: 'unknown' as const, instrumented: false },
  ]
  const edges = [{ from: 'gw', to: 'a', status: 'critical' as const }, { from: 'gw', to: 'b' }, { from: 'gw', to: 'c' }, { from: 'a', to: 'x' }]

  it('sizes nodes with nodeWidth, or to the longest label with "auto"', () => {
    const long = [{ id: 'p', label: 'postgres-primary-0.postgres-headless.db', status: 'ok' as const }]
    const { rerender } = render(<ServiceMap aria-label="Map" nodes={long} edges={[]} />)
    expect(screen.getByRole('button', { name: /^postgres-primary/ }).style.width).toBe('168px')
    rerender(<ServiceMap aria-label="Map" nodes={long} edges={[]} nodeWidth={220} />)
    expect(screen.getByRole('button', { name: /^postgres-primary/ }).style.width).toBe('220px')
    rerender(<ServiceMap aria-label="Map" nodes={long} edges={[]} nodeWidth="auto" />)
    expect(parseInt(screen.getByRole('button', { name: /^postgres-primary/ }).style.width)).toBeGreaterThan(300)
  })

  it('names nodes with status and what they call, and folds quiet nodes into +N', async () => {
    const onSelect = vi.fn()
    render(<ServiceMap aria-label="Map" nodes={nodes} edges={edges} onSelect={onSelect} maxPerColumn={2} />)
    await userEvent.click(screen.getByRole('button', { name: 'gateway: OK, calls a, b, c' }))
    expect(onSelect).toHaveBeenCalledWith('gw')
    expect(screen.getByRole('button', { name: 'cards: No data, not instrumented' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^c: / })).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: '+2 healthy services' }))
    expect(screen.getByRole('button', { name: /^c: OK/ })).toBeInTheDocument()
  })
})

describe('CompareSelection', () => {
  it('ranks attributes by difference and filters by a value', async () => {
    const onFilter = vi.fn()
    render(
      <CompareSelection
        onFilter={onFilter}
        dimensions={[
          { key: 'plan', values: [{ value: 'team', selected: 50, baseline: 50 }, { value: 'free', selected: 50, baseline: 50 }] },
          { key: 'route', values: [{ value: '/charge', selected: 90, baseline: 10 }, { value: '/cart', selected: 10, baseline: 90 }] },
        ]}
      />,
    )
    const cards = within(screen.getByRole('list', { name: 'Attributes, most different first' })).getAllByRole('heading')
    expect(cards.map((h) => h.textContent)).toEqual(['route', 'plan'])
    await userEvent.click(screen.getByRole('button', { name: 'route = /charge: 90% of selection, 10% of baseline. Filter by it' }))
    expect(onFilter).toHaveBeenCalledWith('route', '/charge')
  })
})

describe('LogPatterns', () => {
  it('turns variables into <*> and groups lines by template', () => {
    expect(templateOf('Upstream timeout after 30000ms calling 10.0.4.12:5432')).toBe('Upstream timeout after <*> calling <*>')
    const t = (m: string, level: 'INFO' | 'ERROR' = 'INFO') => ({ id: m + Math.random(), time: new Date(), level, service: 's', message: m })
    const p = findPatterns([t('took 12ms'), t('took 80ms', 'ERROR'), t('hello')])
    expect(p.map((x) => [x.template, x.count, x.level])).toEqual([
      ['took <*>', 2, 'ERROR'],
      ['hello', 1, 'INFO'],
    ])
  })
})

describe('LatencyHeatmap selection', () => {
  it('reports a box dragged over the cells', () => {
    const onSel = vi.fn()
    const { container } = render(<LatencyHeatmap columns={['a', 'b', 'c']} buckets={['fast', 'slow']} counts={[[1, 2], [3, 4], [5, 6]]} onSelectionChange={onSel} />)
    const cells = container.querySelectorAll('.cursor-crosshair > span')
    // Rows are drawn slow first: cells[0..2] are "slow", cells[3..5] "fast".
    fireEvent.mouseDown(cells[1])
    fireEvent.mouseEnter(cells[5])
    fireEvent.mouseUp(cells[5])
    expect(onSel).toHaveBeenCalledWith({ from: 1, to: 2, minBucket: 0, maxBucket: 1 })
  })
})

describe('TimeSeriesChart markers and exemplars', () => {
  it('lists changes and makes exemplars pressable', async () => {
    const onExemplar = vi.fn()
    render(
      <TimeSeriesChart
        title="p95"
        labels={['a', 'b', 'c']}
        series={[{ id: 's', name: 's', data: [1, 2, 3] }]}
        markers={[{ at: 'b', label: 'v2 deployed', kind: 'deploy' }]}
        exemplars={[{ id: 't1', at: 'c', value: 3, label: 'trace t1' }]}
        onExemplar={onExemplar}
      />,
    )
    const list = screen.getByRole('list', { name: 'Events on this chart' })
    expect(within(list).getByText('v2 deployed')).toBeInTheDocument()
    await userEvent.click(within(list).getByRole('button', { name: /trace t1/ }))
    expect(onExemplar).toHaveBeenCalledWith('t1')
  })
})

describe('Severity', () => {
  it('writes the level and filters by it with counts', async () => {
    const onChange = vi.fn()
    render(
      <>
        <SeverityBadge severity="critical" showLevel />
        <SeverityFilter value={[]} onChange={onChange} counts={{ critical: 2, high: 5 }} />
      </>,
    )
    expect(screen.getByText('S1 Critical')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /High\s*5/ }))
    expect(onChange).toHaveBeenCalledWith(['high'])
  })
})

describe('MetricPicker', () => {
  it('searches by name or help, flags high cardinality and reports the pick', async () => {
    const onChange = vi.fn()
    render(
      <MetricPicker
        onChange={onChange}
        metrics={[
          { name: 'http_requests_total', type: 'counter', help: 'requests served', series: 50_000 },
          { name: 'process_memory_bytes', type: 'gauge', help: 'resident memory', series: 12 },
        ]}
      />,
    )
    expect(screen.getByText(/50K series · high cardinality/)).toBeInTheDocument()
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search metrics' }), 'memory')
    const list = screen.getByRole('listbox', { name: 'Metrics' })
    expect(within(list).getAllByRole('option')).toHaveLength(1)
    await userEvent.click(within(list).getByRole('option'))
    expect(onChange).toHaveBeenCalledWith('process_memory_bytes')
  })
})

describe('BreakdownGrid', () => {
  it('sorts values highest first and filters by one', async () => {
    const onFilter = vi.fn()
    render(<BreakdownGrid label="service" onFilter={onFilter} items={[{ value: 'a', data: [1, 1] }, { value: 'b', data: [1, 9] }]} />)
    const tiles = within(screen.getByRole('list', { name: 'Broken down by service' })).getAllByRole('listitem')
    expect(tiles[0]).toHaveTextContent('b')
    await userEvent.click(screen.getByRole('button', { name: 'Filter by service a' }))
    expect(onFilter).toHaveBeenCalledWith('a')
  })
})

describe('TimeSeriesChart anomalies', () => {
  it('names the anomalous window in text', () => {
    render(<TimeSeriesChart labels={['a', 'b', 'c', 'd']} series={[{ id: 's', name: 's', data: [1, 1, 9, 1] }]} anomalies={[0, 0.2, 0.9, 0.8]} />)
    expect(screen.getByText('Anomalies: c–d')).toBeInTheDocument()
  })
})

describe('QueryInspector', () => {
  it('opens a dialog with the query and where the data comes from', async () => {
    render(<QueryInspector query="rate(node_cpu_seconds_total[5m])" help="CPU busy" source="mock" label="Query for CPU" />)
    await userEvent.click(screen.getByRole('button', { name: 'Query for CPU' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('rate(node_cpu_seconds_total[5m])')).toBeInTheDocument()
    expect(within(dialog).getByText('mock')).toBeInTheDocument()
    expect(within(dialog).getByText('CPU busy')).toBeInTheDocument()
  })
})

describe('AlertGroup', () => {
  const now = new Date('2026-12-09T14:30:00Z').getTime()
  const at = (m: number) => new Date(now - m * 60_000).toISOString()
  const alerts = [
    { id: 'a', labels: { alertname: 'ProbeFailed', team: 'web', instance: 'a.io' }, summary: 'A down', startsAt: at(12) },
    { id: 'b', labels: { alertname: 'ProbeFailed', team: 'web', instance: 'b.io' }, summary: 'B down', startsAt: at(130), state: 'inhibited' as const, reason: 'by NodeDown' },
  ]

  it('shows shared labels once, what differs per alert, and the reason a muted alert is quiet', async () => {
    const onAck = vi.fn()
    render(<AlertGroup title="ProbeFailed" alerts={alerts} hideLabels={['alertname']} onAck={onAck} now={now} history={Array(24).fill(1)} />)
    expect(screen.getByText('1 of 2')).toBeInTheDocument()
    expect(screen.getAllByText('team=', { exact: false })).toHaveLength(1)
    expect(screen.getByText('Inhibited')).toBeInTheDocument()
    expect(screen.getByText('by NodeDown')).toBeInTheDocument()
    expect(screen.getByText('2 h 10 m')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'ProbeFailed: fired 24 times in 24 hours' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Acknowledge ProbeFailed for 1 hour' }))
    expect(onAck).toHaveBeenCalled()
  })

  it('helpers: common labels and ages', () => {
    expect(commonLabels(alerts)).toEqual({ alertname: 'ProbeFailed', team: 'web' })
    expect(since(at(47), now)).toBe('47 m')
    expect(since(at(3 * 24 * 60), now)).toBe('3 d')
  })
})

describe('ForecastChart', () => {
  it('fits a line and finds when it reaches capacity', () => {
    const f = forecast([10, 20, 30, 40], 10, 100)
    expect(f.slope).toBeCloseTo(10)
    expect(f.center[0]).toBeCloseTo(50)
    expect(f.reachesAt).toBe(5)
    expect(forecast([50, 50, 50], 30, 100).reachesAt).toBeUndefined()
  })

  it('says the verdict in words', () => {
    render(<ForecastChart title="Disk" labels={['d1', 'd2', 'd3', 'd4']} values={[10, 20, 30, 40]} futureLabels={Array.from({ length: 10 }, (_, i) => `f${i + 1}`)} capacity={100} capacityLabel="full" />)
    expect(screen.getByText('Reaches full around f6')).toBeInTheDocument()
  })
})

describe('MetricCorrelations', () => {
  const flat = Array.from({ length: 30 }, (_, i) => 10 + (i % 3))
  const spiky = flat.map((v, i) => (i >= 20 && i <= 24 ? v * 5 : v))

  it('ranks the metric that moved in the window first', () => {
    const r = rankChanges(
      [
        { id: 'flat', name: 'flat', data: flat },
        { id: 'spiky', name: 'spiky', data: spiky },
      ],
      20,
      24,
    )
    expect(r[0].id).toBe('spiky')
    expect(r[0].score).toBeGreaterThan(0.9)
    expect(r[1].score).toBeLessThan(0.35)
  })

  it('lists only changed metrics and counts the rest', () => {
    render(
      <MetricCorrelations
        from={20}
        to={24}
        items={[
          { id: 'flat', name: 'flat_metric', data: flat },
          { id: 'spiky', name: 'spiky_metric', data: spiky },
        ]}
      />,
    )
    expect(screen.getByText('spiky_metric')).toBeInTheDocument()
    expect(screen.queryByText('flat_metric')).not.toBeInTheDocument()
    expect(screen.getByText('1 more metric did not change much.')).toBeInTheDocument()
  })
})

describe('LogViewer virtualization', () => {
  const many = Array.from({ length: 5000 }, (_, i) => ({ id: String(i), time: new Date(2026, 11, 9, 14, 0, i), level: 'INFO' as const, service: 'api', message: `line ${i}` }))

  it('draws only the lines in view, and the window moves with the scroll', () => {
    const { container } = render(<LogViewer lines={many} maxHeight={240} />)
    const drawn = () => [...container.querySelectorAll('[data-line]')].map((e) => Number((e as HTMLElement).dataset.line))
    expect(drawn().length).toBeGreaterThan(5)
    expect(drawn().length).toBeLessThan(100)
    expect(drawn()[0]).toBe(0)
    const log = screen.getByRole('log')
    log.scrollTop = 24 * 3000
    fireEvent.scroll(log)
    expect(drawn()).toContain(3000)
    expect(drawn()).not.toContain(0)
  })

  it('draws every line below the threshold or when turned off', () => {
    const { container, rerender } = render(<LogViewer lines={many.slice(0, 50)} />)
    expect(container.querySelectorAll('[data-line]')).toHaveLength(50)
    rerender(<LogViewer lines={many.slice(0, 400)} virtualize={false} />)
    expect(container.querySelectorAll('[data-line]')).toHaveLength(400)
  })
})

