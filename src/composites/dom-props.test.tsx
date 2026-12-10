import { render } from '@testing-library/react'
import { createRef, type ReactElement } from 'react'
import { describe, expect, it } from 'vitest'
import { CommandPalette } from '../blocks/command-palette/component'
import { DataTable } from '../blocks/data-table/component'
import { EmptyBlock } from '../blocks/empty-block/component'
import { AlertGroup } from '../domains/observability/alert-group/component'
import { ForecastChart } from '../domains/observability/forecast-chart/component'
import { TimeSeriesChart } from '../domains/observability/time-series-chart/component'
import { CategoryBar } from './category-bar/component'
import { Masonry } from './masonry/component'
import { Result } from './result/component'
import { Shape } from './shape/component'
import { Sparkline } from './sparkline/component'
import { Splitter } from './splitter/component'
import { StatusDot } from './status-dot/component'
import { UptimeBar } from './uptime-bar/component'

// Every kit component and block passes id, style, aria-* and data-* attributes and a ref to its root element (DomProps).
const pass = { id: 'root', 'data-testid': 'root', 'aria-describedby': 'help', style: { outlineWidth: '3px' } } as const

const cases: [string, (ref: ReturnType<typeof createRef<HTMLElement>>) => ReactElement][] = [
  ['StatusDot', (ref) => <StatusDot status="success" label="up" ref={ref} {...pass} />],
  ['Sparkline', (ref) => <Sparkline data={[1, 3, 2]} ref={ref} {...pass} />],
  ['CategoryBar', (ref) => <CategoryBar aria-label="Pods" segments={[{ id: 'a', label: 'A', value: 1 }]} ref={ref} {...pass} />],
  ['Result', (ref) => <Result status="success" title="Done" ref={ref} {...pass} />],
  ['Shape', (ref) => <Shape ref={ref} {...pass}>A</Shape>],
  ['UptimeBar', (ref) => <UptimeBar name="API" data={[1, 1, 0.9]} ref={ref} {...pass} />],
  ['Masonry (own ref too)', (ref) => <Masonry items={[1, 2]} getKey={String} render={(n) => <span>{n}</span>} ref={ref} {...pass} />],
  ['Splitter (own ref too)', (ref) => <Splitter aria-label="Panels" ref={ref} {...pass}>{[<span key="a">a</span>, <span key="b">b</span>]}</Splitter>],
  ['AlertGroup', (ref) => <AlertGroup title="X" alerts={[{ id: '1', labels: {}, startsAt: new Date() }]} ref={ref} {...pass} />],
  ['TimeSeriesChart', (ref) => <TimeSeriesChart labels={['a', 'b']} series={[{ id: 's', name: 's', data: [1, 2] }]} ref={ref} {...pass} />],
  ['ForecastChart', (ref) => <ForecastChart labels={['a', 'b']} values={[1, 2]} futureLabels={['c']} ref={ref} {...pass} />],
  ['EmptyBlock (block)', (ref) => <EmptyBlock title="Nothing" ref={ref} {...pass} />],
  ['DataTable (block)', (ref) => <DataTable aria-label="T" rows={[{ id: 'a' }]} getRowId={(r) => r.id} columns={[{ id: 'id', header: 'Id', isRowHeader: true, cell: (r) => r.id }]} ref={ref} {...pass} />],
  ['CommandPalette (block, on its trigger)', (ref) => <CommandPalette items={[]} onSelect={() => {}} ref={ref} {...pass} />],
]

describe('DOM pass-through', () => {
  for (const [name, el] of cases) {
    it(`${name} forwards id, data-*, aria-*, style and ref to its root`, () => {
      const ref = createRef<HTMLElement>()
      const { getByTestId } = render(el(ref))
      const root = getByTestId('root')
      expect(root).toHaveAttribute('id', 'root')
      expect(root).toHaveAttribute('aria-describedby', 'help')
      expect(root.style.outlineWidth).toBe('3px')
      expect(ref.current).toBe(root)
    })
  }
})
