import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ChatThread, type ThreadMessage } from './chat-thread/component'
import { DataTable, expandToMatches, type DataTableColumn } from './data-table/component'
import { FilterBar } from './filter-bar/component'
import { StatsRow } from './stats-row/component'
import { SideNav } from '../composites/side-nav/component'
import { ForecastChart, forecastFromTrend } from '../domains/observability/forecast-chart/component'

interface Row {
  id: string
  name: string
  children?: Row[]
}
const TREE: Row[] = [
  { id: 'ns-a', name: 'payments', children: [{ id: 'a1', name: 'payments-api' }, { id: 'a2', name: 'payments-cron' }] },
  { id: 'ns-b', name: 'search', children: [{ id: 'b1', name: 'search-api' }] },
]
const COLS: DataTableColumn<Row>[] = [{ id: 'name', header: 'Name', cell: (r) => r.name }]

describe('Kit 0.1.6', () => {
  it('DataTable: expandedKeys controls the open rows and reports chevron presses', async () => {
    const onChange = vi.fn()
    const { rerender } = render(<DataTable aria-label="Pods" rows={TREE} columns={COLS} getRowId={(r) => r.id} getSubRows={(r) => r.children} expandedKeys={[]} onExpandedChange={onChange} />)
    expect(screen.queryByText('payments-cron')).toBeNull()
    await userEvent.click(screen.getAllByRole('button', { name: /^Expand row/ })[0])
    expect(onChange).toHaveBeenLastCalledWith(['ns-a'])
    // Controlled: nothing opens until the parent says so.
    expect(screen.queryByText('payments-cron')).toBeNull()
    rerender(<DataTable aria-label="Pods" rows={TREE} columns={COLS} getRowId={(r) => r.id} getSubRows={(r) => r.children} expandedKeys={['ns-a', 'ns-b']} onExpandedChange={onChange} />)
    expect(screen.getByText('payments-cron')).toBeInTheDocument()
    expect(screen.getByText('search-api')).toBeInTheDocument()
  })

  it('expandToMatches opens only the branches that hold a match', () => {
    const ids = expandToMatches(TREE, (r) => r.children, (r) => r.id, (r) => r.name.includes('cron'))
    expect(ids).toEqual(['ns-a'])
    expect(expandToMatches(TREE, (r) => r.children, (r) => r.id, (r) => r.name === 'search')).toEqual([])
  })

  it('DataTable: virtualized shows every row without pages', () => {
    const rows = Array.from({ length: 30 }, (_, i) => ({ id: String(i), name: `pod ${i}` }))
    render(<DataTable aria-label="Pods" rows={rows} columns={COLS} getRowId={(r) => r.id} virtualized={{ height: 300 }} pageSize={10} />)
    expect(screen.getByRole('grid', { name: 'Pods' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation')).toBeNull()
  })

  it('forecastFromTrend uses the given slope and days left', () => {
    const f = forecastFromTrend({ slope: 2, reachesIn: 5 }, 90, 10, 100)
    expect(f.center[0]).toBe(92)
    expect(f.center[4]).toBe(100)
    expect(f.reachesAt).toBe(4)
    expect(forecastFromTrend({ slope: 2, reachesIn: null }, 90, 10, 100).reachesAt).toBeUndefined()
    expect(forecastFromTrend({ slope: 2, reachesIn: 40 }, 90, 10, 100).reachesAt).toBeUndefined()
    // Without reachesIn the chart finds the point itself on the given line.
    expect(forecastFromTrend({ slope: 5 }, 90, 10, 100).reachesAt).toBe(1)
  })

  it('ForecastChart: the verdict follows the trend passed in, with its basis', () => {
    const values = Array.from({ length: 10 }, () => 50)
    render(
      <ForecastChart
        title="Disk"
        labels={values.map((_, i) => `d${i}`)}
        values={values}
        futureLabels={Array.from({ length: 20 }, (_, i) => `f${i + 1}`)}
        capacity={100}
        trend={{ slope: 10, reachesIn: 5, basis: 'Last 30 days' }}
      />,
    )
    expect(screen.getByText(/around f5/)).toBeInTheDocument()
    expect(screen.getByText('Last 30 days')).toBeInTheDocument()
  })

  it('StatsRow: a tone colours the value and is read as words', () => {
    render(<StatsRow items={[{ id: 'down', label: 'Down', value: 3, tone: 'danger' }, { id: 'up', label: 'Up', value: 9, tone: 'success', toneLabel: 'All answering' }]} />)
    expect(screen.getByText('3')).toHaveClass('text-danger')
    expect(screen.getByText(', Problem')).toBeInTheDocument()
    expect(screen.getByText(', All answering')).toBeInTheDocument()
  })

  it('FilterBar: several segment groups keep their own values', async () => {
    const onStatus = vi.fn()
    const onProbe = vi.fn()
    render(
      <FilterBar
        segments={[
          { label: 'Status', 'aria-label': 'Status', value: 'all', onChange: onStatus, options: [{ id: 'all', label: 'All' }, { id: 'down', label: 'Down' }] },
          { 'aria-label': 'Probe type', value: 'all', onChange: onProbe, options: [{ id: 'all', label: 'Any' }, { id: 'http', label: 'HTTP' }] },
        ]}
      />,
    )
    expect(screen.getByRole('radiogroup', { name: 'Status' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: 'HTTP' }))
    expect(onProbe).toHaveBeenCalledWith('http')
    expect(onStatus).not.toHaveBeenCalled()
  })

  it('ChatThread: busy locks the composer and Stop calls onStop; messages may have no time', async () => {
    const onStop = vi.fn()
    const messages: ThreadMessage[] = [{ id: '1', mine: true, body: 'Why?' }, { id: '2', body: 'Because.' }]
    function Box() {
      const [draft, setDraft] = useState('')
      return <ChatThread title="Assistant" initials="AI" me={{ name: 'Me', initials: 'ME' }} messages={messages} busy onStop={onStop} draft={draft} onDraftChange={setDraft} onSend={() => {}} />
    }
    render(<Box />)
    expect(screen.getByText('Because.')).toBeInTheDocument()
    expect(document.querySelector('time')).toBeNull()
    expect(screen.getByRole('textbox', { name: 'Message Assistant' })).toBeDisabled()
    expect(screen.queryByRole('button', { name: 'Send' })).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Stop' }))
    expect(onStop).toHaveBeenCalledTimes(1)
  })

  it('SideNav: target and reloadDocument', () => {
    render(
      <SideNav
        sections={[
          {
            items: [
              { id: 'docs', label: 'Docs', href: '/docs/', reloadDocument: true },
              { id: 'status', label: 'Status', href: 'https://status.example.com', target: '_blank' },
            ],
          },
        ]}
      />,
    )
    const docs = screen.getByRole('link', { name: 'Docs' })
    expect(docs.tagName).toBe('A')
    expect(docs).toHaveAttribute('href', '/docs/')
    const status = screen.getByRole('link', { name: /Status/ })
    expect(status).toHaveAttribute('target', '_blank')
    expect(status).toHaveAttribute('rel', 'noopener noreferrer')
    expect(status).toHaveTextContent('opens in a new tab')
  })
})
