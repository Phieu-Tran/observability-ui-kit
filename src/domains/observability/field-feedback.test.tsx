import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AlertGroup, formatSpan, parseDuration } from './alert-group/component'
import { MetricCard, metricLevel } from './metric-card/component'
import { ServiceMap, reachable, routeThrough } from './service-map/component'
import { breachWindows, breaks, TimeSeriesChart } from './time-series-chart/component'

// 0.1.5: gaps found by using the kit in a real project.

describe('AlertGroup: pending, value, how long', () => {
  const now = new Date('2026-12-12T10:00:00Z').getTime()
  const at = (m: number) => new Date(now - m * 60_000).toISOString()

  it('reads Prometheus durations', () => {
    expect(parseDuration('5m')).toBe(300_000)
    expect(parseDuration('1h30m')).toBe(5_400_000)
    expect(parseDuration('90s')).toBe(90_000)
    expect(parseDuration(1500)).toBe(1500)
    expect(parseDuration('soon')).toBeNaN()
    expect(formatSpan(45_000)).toBe('45 s')
    expect(formatSpan(5_400_000)).toBe('1 h 30 m')
  })

  it('keeps pending apart from firing and shows the value and the wait', () => {
    render(
      <AlertGroup
        title="HostHighCpu"
        now={now}
        hideLabels={['alertname']}
        onAck={() => {}}
        alerts={[
          { id: 'a', labels: { alertname: 'HostHighCpu', instance: 'app-01' }, value: '97.3 %', startsAt: at(38), for: '5m' },
          { id: 'b', labels: { alertname: 'HostHighCpu', instance: 'app-07' }, value: '91.0 %', state: 'pending', startsAt: at(2), for: '5m' },
        ]}
      />,
    )
    // One firing of two: pending is not counted as active.
    expect(screen.getByText('1 of 2')).toBeInTheDocument()
    expect(screen.getByText('1 pending')).toBeInTheDocument()
    expect(screen.getByText('97.3 %')).toBeInTheDocument()
    expect(screen.getByText('38 m')).toBeInTheDocument()
    expect(screen.getByText('2 m / 5 m')).toBeInTheDocument()
    expect(screen.getByText('pending for 2 m of 5 m')).toBeInTheDocument()
    expect(screen.getByText('fires in 3 m if it still holds')).toBeInTheDocument()
    expect(screen.getByText('Pending')).toBeInTheDocument()
  })

  it('a group with only pending alerts offers no Ack', () => {
    render(<AlertGroup title="DiskFilling" now={now} onAck={() => {}} alerts={[{ id: 'p', labels: { instance: 'db-1' }, state: 'pending', activeAt: at(1), startsAt: at(1) }]} />)
    expect(screen.queryByRole('button', { name: /Acknowledge/ })).toBeNull()
    expect(screen.getByText('1 m')).toBeInTheDocument()
  })
})

describe('MetricCard: status from outside, no data', () => {
  it('shows the status it is given, never one from thresholds', () => {
    render(<MetricCard label="Disk free" value={50} unit="%" status="critical" statusLabel="Firing" thresholds={{ warning: 20, critical: 10 }} />)
    expect(screen.getByText('Firing')).toBeInTheDocument()
    expect(screen.queryByText('Healthy')).toBeNull()
    expect(screen.getByText('Warning 20.0 % · critical 10.0 %')).toBeInTheDocument()
  })

  it('null is "No data": a dash, no trend, no status from thresholds', () => {
    render(<MetricCard label="p99" value={null} unit="ms" trend={12} invert thresholds={{ warning: 300, critical: 500 }} data={[300, null, 320]} />)
    expect(screen.getByText('—')).toBeInTheDocument()
    expect(screen.getAllByText('No data')).toHaveLength(2)
    expect(screen.queryByText('ms')).toBeNull()
    expect(screen.queryByText('Critical')).toBeNull()
    expect(metricLevel(null, { warning: 1, critical: 2 })).toBe('unknown')
    expect(metricLevel(3, { warning: 1, critical: 2 }, true)).toBe('critical')
  })

  it('without status or thresholds there is no dot (as before)', () => {
    render(<MetricCard label="Requests" value={12} />)
    expect(screen.queryByRole('status')).toBeNull()
  })
})

describe('TimeSeriesChart: violation bands and "<" rules', () => {
  it('breaks respects the operator; windows are runs of breaking points', () => {
    expect(breaks(5, { value: 10, op: '<' })).toBe(true)
    expect(breaks(10, { value: 10, op: '<' })).toBe(false)
    expect(breaks(10, { value: 10, op: '<=' })).toBe(true)
    expect(breaks(11, { value: 10 })).toBe(true)
    expect(breaks(null, { value: 10 })).toBe(false)
    expect(breachWindows([20, 8, 7, 15, 9], { value: 10, op: '<' })).toEqual([
      [1, 2],
      [4, 4],
    ])
  })

  it('lists the windows that broke a rule in words', () => {
    render(
      <TimeSeriesChart
        title="Free disk"
        labels={['10:00', '10:01', '10:02', '10:03']}
        unit="%"
        breaches
        thresholds={[{ value: 10, label: 'critical 10%', level: 'critical', op: '<', area: true }]}
        series={[{ id: 'd', name: 'free disk', data: [30, 8, 6, 25] }]}
      />,
    )
    expect(screen.getByText('Rule broken: 10:01–10:02 free disk < critical 10%')).toBeInTheDocument()
  })

  it('says so when nothing broke', () => {
    render(<TimeSeriesChart labels={['a', 'b']} breaches thresholds={[{ value: 90, label: 'max', level: 'warning' }]} series={[{ id: 's', name: 's', data: [1, 2] }]} />)
    expect(screen.getByText('No rule broken in this range')).toBeInTheDocument()
  })
})

describe('ServiceMap: light up the route', () => {
  const nodes = ['web', 'gw', 'auth', 'checkout', 'billing', 'pg', 'search'].map((id) => ({ id, label: id, status: 'ok' as const }))
  const edges = [
    { from: 'web', to: 'gw' },
    { from: 'gw', to: 'auth' },
    { from: 'gw', to: 'checkout' },
    { from: 'gw', to: 'search' },
    { from: 'checkout', to: 'billing' },
    { from: 'billing', to: 'pg' },
  ]

  it('finds callers up and callees down, cycle-safe', () => {
    expect([...reachable('checkout', edges, 'up')].sort()).toEqual(['gw', 'web'])
    expect([...reachable('checkout', edges, 'down')].sort()).toEqual(['billing', 'pg'])
    const r = routeThrough('checkout', edges)
    expect([...r.nodes].sort()).toEqual(['billing', 'checkout', 'gw', 'pg', 'web'])
    expect(r.edges.has('gw>search')).toBe(false)
    expect(r.edges.has('web>gw')).toBe(true)
    expect(reachable('a', [{ from: 'a', to: 'b' }, { from: 'b', to: 'a' }], 'down')).toEqual(new Set(['b']))
  })

  it('hovering a node lights its route and says so', () => {
    render(<ServiceMap aria-label="Map" nodes={nodes} edges={edges} highlightPath />)
    const checkout = screen.getByRole('button', { name: /^checkout:/ })
    fireEvent.mouseEnter(checkout)
    expect(screen.getByText('Route through checkout: 5 services')).toBeInTheDocument()
    expect(checkout).toHaveAttribute('data-lit', 'true')
    expect(screen.getByRole('button', { name: /^search:/ })).not.toHaveAttribute('data-lit')
    fireEvent.mouseLeave(checkout)
    expect(screen.queryByText(/Route through/)).toBeNull()
  })

  it('a selected node keeps its route lit; a given path wins', async () => {
    const { rerender } = render(<ServiceMap aria-label="Map" nodes={nodes} edges={edges} highlightPath selectedId="auth" onSelect={vi.fn()} />)
    expect(screen.getByText('Route through auth: 3 services')).toBeInTheDocument()
    rerender(<ServiceMap aria-label="Map" nodes={nodes} edges={edges} path={['web', 'gw', 'search']} />)
    expect(screen.getByText('Path: web → gw → search')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^checkout:/ })).not.toHaveAttribute('data-lit')
  })

  it('focus works like hover', async () => {
    render(<ServiceMap aria-label="Map" nodes={nodes} edges={edges} highlightPath />)
    await userEvent.tab()
    expect(screen.getByText(/^Route through /)).toBeInTheDocument()
  })
})
