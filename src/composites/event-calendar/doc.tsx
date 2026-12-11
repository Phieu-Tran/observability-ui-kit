import { useState } from 'react'
import { CalendarDate } from '@internationalized/date'
import type { CompositeDoc } from '../types'
import { setKitDrag } from '../_dom/drag'
import { EventCalendar, type CalendarEvent } from './component'

const TODAY = new CalendarDate(2026, 12, 9)
const EVENTS: CalendarEvent[] = [
  { id: '1', title: 'Postmortem INC-212', date: '2026-12-10', time: '10:00', end: '11:00', color: 'var(--chart-1)' },
  { id: '2', title: 'Release v2.15', date: '2026-12-11', time: '15:00', color: 'var(--chart-2)', description: 'Status page subscriptions' },
  { id: '3', title: 'On-call: Mai', date: '2026-12-14', color: 'var(--chart-3)' },
  { id: '4', title: 'Design review', date: '2026-12-09', time: '16:30', color: 'var(--chart-1)' },
  { id: '5', title: 'Standup', date: '2026-12-09', time: '09:15', color: 'var(--chart-7)' },
  { id: '6', title: '1:1 Linh', date: '2026-12-09', time: '11:00', color: 'var(--chart-7)' },
  { id: '7', title: 'Lunch & learn', date: '2026-12-09', time: '12:30', color: 'var(--chart-5)' },
  { id: '8', title: 'Christmas', date: '2026-12-25', color: 'var(--chart-7)' },
]

function Selectable() {
  const [day, setDay] = useState(TODAY)
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="overflow-hidden rounded-2xl border border-separator">
        <EventCalendar month={TODAY} today={TODAY} events={EVENTS} selected={{ start: day, end: day }} onDayPress={setDay} />
      </div>
      <p className="text-sm text-muted">Selected: {day.toString()}</p>
    </div>
  )
}

function Planning() {
  const [events, setEvents] = useState(EVENTS)
  const [tasks, setTasks] = useState([
    { id: 't1', title: 'Write the INC-212 postmortem' },
    { id: 't2', title: 'Rotate staging certificates' },
  ])
  const [last, setLast] = useState('Double-click a day, drag an event, or drag a task onto a day.')
  return (
    <div className="flex w-full flex-col gap-3">
      <ul className="flex flex-wrap gap-2" aria-label="Tasks to plan">
        {tasks.map((t) => (
          <li key={t.id} draggable onDragStart={(e) => setKitDrag(e, { id: t.id, kind: 'task', title: t.title })} className="cursor-grab rounded-lg border border-separator bg-surface-secondary px-2 py-1 text-sm">
            {t.title}
          </li>
        ))}
      </ul>
      <div className="overflow-hidden rounded-2xl border border-separator">
        <EventCalendar
          month={TODAY}
          today={TODAY}
          events={events}
          onCreate={(d) => {
            setEvents((l) => [...l, { id: String(Date.now()), title: 'New event', date: d.toString(), color: 'var(--chart-4)' }])
            setLast(`Created on ${d.toString()}`)
          }}
          onEventMove={(id, d) => {
            setEvents((l) => l.map((e) => (e.id === id ? { ...e, date: d.toString() } : e)))
            setLast(`Moved to ${d.toString()}`)
          }}
          onDropItem={(item, d) => {
            setEvents((l) => [...l, { id: item.id, title: item.title ?? item.id, date: d.toString(), color: 'var(--chart-2)' }])
            setTasks((l) => l.filter((t) => t.id !== item.id))
            setLast(`Planned ${item.title} on ${d.toString()}`)
          }}
        />
      </div>
      <p className="text-sm text-muted" aria-live="polite">
        {last}
      </p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'event-calendar',
  name: 'EventCalendar',
  group: 'Data display',
  description:
    'A month grid with events: six weeks as a real table, today marked, a highlighted range, event pills with a details popover, "+N more" when a day is busy, and optionally create on a day, drag events between days and drop tasks on a day.',
  covers: ['AntD Calendar (month view)', 'FullCalendar dayGridMonth', 'Tabler calendar'],
  builtFrom: ['Button', 'Popover', '@internationalized/date'],
  props: [
    {
      component: 'EventCalendar',
      rows: [
        { name: 'month', type: 'CalendarDate', description: 'Any day in the month to show.' },
        { name: 'events', type: '{ id, title, date, time?, end?, color?, description? }[]', description: 'Dates are YYYY-MM-DD.' },
        { name: 'today / selected', type: 'CalendarDate / { start, end }', description: 'Mark today; highlight a range.' },
        { name: 'onDayPress', type: '(day) => void', description: 'Makes day numbers buttons.' },
        { name: 'renderEvent', type: '(e) => ReactNode', description: 'Custom event chip.' },
        { name: 'onCreate', type: '(day) => void', description: 'Double-click a day, its "+" button, or Enter on the day number when there is no onDayPress.' },
        { name: 'onEventMove', type: '(id, day) => void', description: 'Drag an event to another day; Alt + arrows move a focused one.' },
        { name: 'onDropItem', type: '(item, day) => void', description: 'A kit item (`setKitDrag`: TaskRow, PlannerPanel) dropped on a day.' },
        {
          name: 'maxPerDay / weekStartsOn / locale',
          type: 'number / "mon" | "sun" / string',
          default: '3 / from the locale / page locale',
          description: 'Density and locale (default: KitI18nProvider, else the browser).',
        },
      ],
    },
  ],
  a11y: [
    'A table named by the month with column headers; today has aria-current="date".',
    'Day buttons say the full date and the event count; "+2 more" opens a dialog listing them all.',
    'Every drag has a key: the "+" button creates on a day, Alt + ← → moves a focused event a day and Alt + ↑ ↓ a week, announced in words; dropping tasks has a button path in PlannerPanel (Schedule).',
  ],
  demos: [
    { title: 'Pick a day', Demo: Selectable },
    { title: 'Create, move and drop tasks', Demo: Planning },
    {
      title: 'Sunday first, read-only',
      Demo: () => (
        <div className="w-full overflow-hidden rounded-2xl border border-separator">
          <EventCalendar month={new CalendarDate(2027, 1, 1)} events={[{ id: 'a', title: 'New year', date: '2027-01-01' }]} weekStartsOn="sun" />
        </div>
      ),
    },
  ],
}
