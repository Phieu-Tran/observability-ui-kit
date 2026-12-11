import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CalendarDate } from '@internationalized/date'
import { describe, expect, it, vi } from 'vitest'
import { KIT_DRAG_TYPE } from './_dom/drag'
import { EventCalendar } from './event-calendar/component'
import { TimeGrid } from './time-grid/component'

/** A DataTransfer stand-in for jsdom, carrying a kit item. */
function kitTransfer(item: object) {
  const data: Record<string, string> = { [KIT_DRAG_TYPE]: JSON.stringify(item) }
  return { types: [KIT_DRAG_TYPE], getData: (k: string) => data[k] ?? '', setData: (k: string, v: string) => (data[k] = v), effectAllowed: 'all' }
}

const MON = new CalendarDate(2026, 12, 7)

describe('TimeGrid', () => {
  const events = [
    { id: 'a', title: 'Standup', date: '2026-12-07', time: '09:00', end: '09:30' },
    { id: 'b', title: 'Holiday', date: '2026-12-08' },
  ]

  it('names events by day and time, and puts untimed ones in the all-day row', () => {
    render(<TimeGrid start={MON} days={3} events={events} />)
    expect(screen.getByRole('button', { name: 'Standup, Monday, December 7, 09:00 to 09:30' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Holiday, Tuesday, December 8, All day/ })).toBeInTheDocument()
  })

  it('moves an event with the arrow keys and resizes it with Shift', async () => {
    const onEventChange = vi.fn()
    render(<TimeGrid start={MON} days={3} events={events} onEventChange={onEventChange} />)
    const ev = screen.getByRole('button', { name: /^Standup/ })
    ev.focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(onEventChange).toHaveBeenLastCalledWith('a', { date: '2026-12-07', time: '09:15', end: '09:45' })
    await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}')
    expect(onEventChange).toHaveBeenLastCalledWith('a', { date: '2026-12-07', time: '09:00', end: '09:45' })
    await userEvent.keyboard('{ArrowRight}')
    expect(onEventChange).toHaveBeenLastCalledWith('a', { date: '2026-12-08', time: '09:00', end: '09:30' })
    expect(screen.getByText('Standup moved to Tuesday, December 8, 09:00 to 09:30')).toBeInTheDocument()
  })

  it('creates from a focused day column with the keyboard', async () => {
    const onCreate = vi.fn()
    render(<TimeGrid start={MON} days={1} events={[]} onCreate={onCreate} />)
    screen.getByRole('group', { name: /Monday, December 7\. Arrow keys pick a time/ }).focus()
    await userEvent.keyboard('{ArrowDown}{Shift>}{ArrowDown}{/Shift}{Enter}')
    expect(onCreate).toHaveBeenCalledWith({ date: '2026-12-07', time: '08:30', end: '09:30' })
  })

  it('takes a dropped task on the day it lands, with its length', () => {
    const onDropItem = vi.fn()
    const { container } = render(<TimeGrid start={MON} days={3} events={[]} onDropItem={onDropItem} />)
    const tuesday = container.querySelector('[data-date="2026-12-08"]')!
    fireEvent.drop(tuesday, { dataTransfer: kitTransfer({ id: 'T-1', kind: 'task', title: 'Write postmortem', duration: 30 }) })
    expect(onDropItem).toHaveBeenCalledWith({ id: 'T-1', kind: 'task', title: 'Write postmortem', duration: 30 }, { date: '2026-12-08', time: '00:00', end: '00:30' })
  })
})

describe('EventCalendar editing', () => {
  const month = new CalendarDate(2026, 12, 1)
  const events = [{ id: 'e1', title: 'Release', date: '2026-12-10' }]

  it('creates from the day "+" button and moves events with Alt + arrows', async () => {
    const onCreate = vi.fn()
    const onEventMove = vi.fn()
    render(<EventCalendar month={month} events={events} onCreate={onCreate} onEventMove={onEventMove} />)
    await userEvent.click(screen.getByRole('button', { name: 'New event on Friday, December 11' }))
    expect(onCreate.mock.calls[0][0].toString()).toBe('2026-12-11')
    screen.getByRole('button', { name: 'Release, all day' }).focus()
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}')
    expect(onEventMove.mock.calls[0][0]).toBe('e1')
    expect(onEventMove.mock.calls[0][1].toString()).toBe('2026-12-17')
    expect(screen.getByText('Release moved to Thursday, December 17')).toBeInTheDocument()
  })

  it('Enter on the day number creates when there is no onDayPress', async () => {
    const onCreate = vi.fn()
    render(<EventCalendar month={month} events={[]} onCreate={onCreate} />)
    screen.getByRole('button', { name: 'Wednesday, December 9' }).focus()
    await userEvent.keyboard('{Enter}')
    expect(onCreate.mock.calls[0][0].toString()).toBe('2026-12-09')
  })

  it('moves a dropped event and passes other dropped items on', () => {
    const onEventMove = vi.fn()
    const onDropItem = vi.fn()
    render(<EventCalendar month={month} events={events} onEventMove={onEventMove} onDropItem={onDropItem} />)
    const cell = screen.getByText('14').closest('td')!
    fireEvent.drop(cell, { dataTransfer: kitTransfer({ id: 'e1', kind: 'event', title: 'Release' }) })
    expect(onEventMove.mock.calls[0][1].toString()).toBe('2026-12-14')
    fireEvent.drop(cell, { dataTransfer: kitTransfer({ id: 'T-9', kind: 'task', title: 'Docs' }) })
    expect(onDropItem.mock.calls[0][0]).toEqual({ id: 'T-9', kind: 'task', title: 'Docs' })
  })
})
