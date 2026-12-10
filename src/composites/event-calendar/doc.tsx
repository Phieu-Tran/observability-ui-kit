import { useState } from 'react'
import { CalendarDate } from '@internationalized/date'
import type { CompositeDoc } from '../types'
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

export const doc: CompositeDoc = {
  slug: 'event-calendar',
  name: 'EventCalendar',
  group: 'Data display',
  description: 'A month grid with events: six weeks as a real table, today marked, a highlighted range, event pills with a details popover, and "+N more" when a day is busy.',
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
        { name: 'maxPerDay / weekStartsOn / locale', type: 'number / "mon" | "sun" / string', default: '3 / from the locale / page locale', description: 'Density and locale (default: KitI18nProvider, else the browser).' },
      ],
    },
  ],
  a11y: ['A table named by the month with column headers; today has aria-current="date".', 'Day buttons say the full date and the event count; "+2 more" opens a dialog listing them all.'],
  demos: [
    { title: 'Pick a day', Demo: Selectable },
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
