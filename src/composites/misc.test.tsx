import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { CalendarDate } from '@internationalized/date'
import { Star, StarFill } from '@gravity-ui/icons'
import { describe, expect, it, vi } from 'vitest'
import { CategoryBar } from './category-bar/component'
import { ChatMessage } from './chat-message/component'
import { EventCalendar } from './event-calendar/component'
import { FileIcon, fileKind } from './file-icon/component'
import { MockupBrowser } from './mockup-affix/component'
import { Ribbon } from './ribbon/component'
import { Shape } from './shape/component'
import { Signal } from './signal/component'
import { SortableList } from './sortable-list/component'
import { SwitchIcon } from './switch-icon/component'
import { TextShimmer } from './text-shimmer/component'
import { UptimeBar } from './uptime-bar/component'

describe('small display pieces', () => {
  it('Shape is decorative unless labelled', () => {
    const { container } = render(<Shape>AB</Shape>)
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true')
    render(<Shape aria-label="Healthy">OK</Shape>)
    expect(screen.getByRole('img', { name: 'Healthy' })).toBeInTheDocument()
  })

  it('FileIcon picks the kind from the extension', () => {
    expect(fileKind('report.PDF')).toBe('pdf')
    expect(fileKind('data.csv')).toBe('sheet')
    expect(fileKind('Design', true)).toBe('folder')
    expect(fileKind('weird.bin')).toBe('file')
    render(<FileIcon name="a.pptx" labelled />)
    expect(screen.getByRole('img', { name: 'Presentation' })).toHaveTextContent('PPTX')
  })

  it('Signal speaks its level', () => {
    render(<Signal value={3} label="Network" />)
    expect(screen.getByRole('img', { name: 'Network: good (3 of 4 bars)' })).toBeInTheDocument()
  })

  it('UptimeBar summarises the row and counts outage days', () => {
    render(<UptimeBar name="billing" data={[1, 1, 0.5, 1]} />)
    expect(screen.getByRole('img', { name: 'billing: 87.50% uptime over 4 days, 1 day with an outage' })).toBeInTheDocument()
  })

  it('Ribbon renders its text and nothing when empty', () => {
    const { rerender } = render(<Ribbon text="Most popular">card</Ribbon>)
    expect(screen.getByText('Most popular')).toBeInTheDocument()
    rerender(<Ribbon>card</Ribbon>)
    expect(screen.queryByText('Most popular')).not.toBeInTheDocument()
  })

  it('TextShimmer and MockupBrowser keep content readable', () => {
    render(
      <MockupBrowser url="status.acme.io">
        <TextShimmer>Loading…</TextShimmer>
      </MockupBrowser>,
    )
    expect(screen.getByText('Loading…')).toBeInTheDocument()
    expect(screen.queryByText('status.acme.io')?.closest('[aria-hidden]')).not.toBeNull()
  })
})

describe('SwitchIcon', () => {
  it('is a toggle button', async () => {
    const onChange = vi.fn()
    render(<SwitchIcon off={<Star />} on={<StarFill />} aria-label="Star" onChange={onChange} />)
    const b = screen.getByRole('button', { name: 'Star' })
    expect(b).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(b)
    expect(onChange).toHaveBeenCalledWith(true)
    expect(b).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('ChatMessage', () => {
  it('names the author, shows the delivery state and toggles reactions', async () => {
    const onReact = vi.fn()
    render(
      <ol>
        <ChatMessage author={{ name: 'Mai Tran', initials: 'MT' }} mine time={new Date(2026, 11, 9, 9, 5)} status="read" reactions={[{ emoji: '🎉', count: 2, mine: true }]} onReact={onReact}>
          Shipped
        </ChatMessage>
      </ol>,
    )
    const item = screen.getByRole('listitem')
    expect(item).toHaveTextContent('You: Shipped')
    expect(within(item).getByText('Read')).toBeInTheDocument()
    const reaction = screen.getByRole('button', { name: '🎉 2, including you' })
    expect(reaction).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(reaction)
    expect(onReact).toHaveBeenCalledWith('🎉')
  })
})

describe('EventCalendar', () => {
  it('is a month table with today marked and a "+N more" overflow', () => {
    const day = '2026-12-09'
    render(
      <EventCalendar
        month={new CalendarDate(2026, 12, 1)}
        today={new CalendarDate(2026, 12, 9)}
        onDayPress={() => {}}
        maxPerDay={2}
        events={[1, 2, 3].map((n) => ({ id: String(n), title: `E${n}`, date: day, time: `0${n}:00` }))}
      />,
    )
    expect(screen.getByRole('table', { name: 'December 2026' })).toBeInTheDocument()
    const today = screen.getByRole('button', { name: /Wednesday, December 9, 3 events/ })
    expect(today).toHaveAttribute('aria-current', 'date')
    expect(screen.getByRole('button', { name: /Show all 3 events/ })).toHaveTextContent('+2 more')
  })
})

describe('SortableList', () => {
  function Harness({ onChange }: { onChange: (ids: string[]) => void }) {
    const [items, setItems] = useState(['a', 'b', 'c'])
    return (
      <SortableList
        aria-label="Order"
        items={items}
        getKey={(x) => x}
        getLabel={(x) => x.toUpperCase()}
        onReorder={(next) => {
          setItems(next)
          onChange(next)
        }}
        render={(x) => <span>{x}</span>}
      />
    )
  }

  it('reorders with Space and the arrow keys, and Esc restores', async () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)
    screen.getByRole('button', { name: 'Reorder A, position 1 of 3' }).focus()
    await userEvent.keyboard(' ')
    expect(screen.getByRole('button', { name: /Reorder A/ })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.keyboard('{ArrowDown}')
    expect(onChange).toHaveBeenLastCalledWith(['b', 'a', 'c'])
    await userEvent.keyboard('{ArrowDown}')
    expect(onChange).toHaveBeenLastCalledWith(['b', 'c', 'a'])
    await userEvent.keyboard('{Escape}')
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b', 'c'])
    expect(screen.getByText(/Cancelled. A returned to position 1 of 3/)).toBeInTheDocument()
  })
})

describe('CategoryBar', () => {
  it('reads every part with its share and lists them in the legend', () => {
    render(
      <CategoryBar
        aria-label="Pods by phase"
        show="both"
        segments={[
          { id: 'run', label: 'Running', value: 6, tone: 'accent' },
          { id: 'pend', label: 'Pending', value: 2, tone: 'warning' },
          { id: 'fail', label: 'Failed', value: 0, tone: 'danger' },
        ]}
      />,
    )
    expect(screen.getByRole('img', { name: 'Pods by phase: Running 6 (75%), Pending 2 (25%), Failed 0 (0%)' })).toBeInTheDocument()
    const legend = within(screen.getByRole('list', { name: 'Legend' })).getAllByRole('listitem')
    expect(legend.map((li) => li.textContent)).toEqual(['Running6 · 75%', 'Pending2 · 25%', 'Failed0 · 0%'])
  })
})
