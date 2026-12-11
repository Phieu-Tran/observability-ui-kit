import { useState } from 'react'
import { CalendarDate } from '@internationalized/date'
import { ToggleButton, ToggleButtonGroup } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { TimeGrid, type CalendarEvent, type TimeSlot } from './component'

const MONDAY = new CalendarDate(2026, 12, 7)
const TODAY = new CalendarDate(2026, 12, 9)
const SEED: CalendarEvent[] = [
  { id: '1', title: 'Standup', date: '2026-12-07', time: '09:15', end: '09:30', color: 'var(--chart-7)' },
  { id: '2', title: 'Postmortem INC-212', date: '2026-12-08', time: '10:00', end: '11:00', color: 'var(--chart-1)' },
  { id: '3', title: 'Design review', date: '2026-12-09', time: '10:30', end: '12:00', color: 'var(--chart-1)' },
  { id: '4', title: '1:1 Linh', date: '2026-12-09', time: '11:00', end: '11:30', color: 'var(--chart-7)' },
  { id: '5', title: 'Release v2.15', date: '2026-12-11', time: '15:00', end: '16:00', color: 'var(--chart-2)' },
  { id: '6', title: 'On-call: Mai', date: '2026-12-10', color: 'var(--chart-3)' },
]

function Editable() {
  const [days, setDays] = useState(7)
  const [events, setEvents] = useState(SEED)
  const [last, setLast] = useState('Drag an event, its bottom edge, or across empty time.')
  const apply = (id: string, s: TimeSlot) => setEvents((l) => l.map((e) => (e.id === id ? { ...e, ...s } : e)))
  return (
    <div className="flex w-full flex-col gap-3">
      <ToggleButtonGroup aria-label="Days shown" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[String(days)]} onSelectionChange={(k) => setDays(Number([...k][0]))}>
        {[1, 3, 5, 7].map((n, i) => (
          <ToggleButton key={n} id={String(n)}>
            {i > 0 && <ToggleButtonGroup.Separator />}
            {n === 1 ? 'Day' : n === 7 ? 'Week' : `${n} days`}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <div className="overflow-hidden rounded-2xl border border-separator">
        <TimeGrid
          start={days === 7 || days === 5 ? MONDAY : TODAY}
          days={days}
          today={TODAY}
          now="13:40"
          events={events}
          height="24rem"
          onEventChange={(id, s) => {
            apply(id, s)
            setLast(`Moved to ${s.date} ${s.time}–${s.end}`)
          }}
          onCreate={(s) => {
            setEvents((l) => [...l, { id: String(Date.now()), title: 'New event', ...s, color: 'var(--chart-4)' }])
            setLast(`Created ${s.date} ${s.time}–${s.end}`)
          }}
          onEventPress={(e) => setLast(`Opened ${e.title}`)}
        />
      </div>
      <p className="text-sm text-muted" aria-live="polite">
        {last}
      </p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'time-grid',
  name: 'TimeGrid',
  group: 'Data display',
  description:
    'Hours down, days across: a day, 3-day, work-week or week view. Drag an event to move it, drag its bottom edge to resize it, drag across empty time to create one, drop tasks from a planner on it; arrow keys do the same.',
  covers: ['FullCalendar timeGridWeek / timeGridDay', 'Google Calendar week view', 'Outlook work week'],
  builtFrom: ['@internationalized/date', 'pointer events', 'kit drag (setKitDrag)'],
  props: [
    {
      component: 'TimeGrid',
      rows: [
        { name: 'start / days', type: 'CalendarDate / number', default: '— / 7', description: 'First day and how many: 1, 3, 5 or 7.' },
        { name: 'events', type: 'CalendarEvent[]', description: 'Same shape as EventCalendar; events with no `time` go in the all-day row.' },
        { name: 'today / now', type: 'CalendarDate / "HH:MM"', description: 'Marks today and draws the current-time line.' },
        { name: 'onEventChange', type: '(id, { date, time, end }) => void', description: 'Move or resize; makes events draggable.' },
        { name: 'onCreate', type: '({ date, time, end }) => void', description: 'Drag across empty time, double-click it, or Enter on a focused day column.' },
        { name: 'onDropItem', type: '(item, slot) => void', description: 'A kit item (TaskRow, PlannerPanel) dropped on a time; its `duration` sets the length.' },
        { name: 'onEventPress / renderEvent', type: '(e) => void / (e) => ReactNode', description: 'Open an event; custom block content.' },
        { name: 'startHour / endHour / hourHeight / step', type: 'number', default: '0 / 24 / 48 / 15', description: 'Hours shown, pixels per hour, minutes drags snap to.' },
        { name: 'scrollTo / height', type: '"HH:MM" / CSS length', default: '"08:00" / "36rem"', description: 'First hour in view; height of the scrolling area.' },
      ],
    },
  ],
  a11y: [
    'Each event is a button that says its title, day and time; arrow keys move it by `step` or a day, Shift + ↑/↓ changes its end, and the change is announced.',
    'With `onCreate`, each day column is focusable: ↑/↓ pick a half hour, Shift + ↓ makes it longer, Enter creates.',
    'Drags snap to `step`, Escape cancels; touch moves events by dragging them (empty time still scrolls), and creating on touch is a double tap.',
  ],
  demos: [
    { title: 'Week, 5 days, 3 days or a day, editable', Demo: Editable },
    {
      title: 'Read-only working hours',
      Demo: () => (
        <div className="w-full overflow-hidden rounded-2xl border border-separator">
          <TimeGrid start={MONDAY} days={5} today={TODAY} events={SEED} startHour={8} endHour={18} hourHeight={40} height="20rem" />
        </div>
      ),
    },
  ],
}
