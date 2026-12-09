import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { CompositeDoc } from '../../composites/types'
import { IncidentTimeline } from './incident-timeline/component'
import { LatencyHeatmap } from './latency-heatmap/component'
import { MetricCard } from './metric-card/component'
import { parseQuery, QueryBar } from './query-bar/component'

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
