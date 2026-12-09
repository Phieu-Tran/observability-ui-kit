import { useMemo, useState } from 'react'
import { CalendarDate, getLocalTimeZone } from '@internationalized/date'
import { Button, Card, Popover, RangeCalendar } from '@heroui/react'
import { ChevronLeft, ChevronRight, Plus } from '@gravity-ui/icons'
import { DateRangeFilter, type DateRange } from '../../composites/date-range-filter/component'
import { NewEventModal } from '../blocks/NewEventModal'
import { PageHeader } from '../blocks/PageHeader'
import { APP_TODAY } from '../blocks/TimeRangePicker'
import { events as seedEvents, type CalEvent } from '../data/workspace'
import { AppLayout } from '../layout/AppLayout'

const KIND_COLOR: Record<CalEvent['kind'], string> = { meeting: 'var(--chart-1)', deploy: 'var(--chart-2)', oncall: 'var(--chart-3)', holiday: 'var(--chart-7)' }
const KIND_LABEL: Record<CalEvent['kind'], string> = { meeting: 'Meeting', deploy: 'Release', oncall: 'On-call', holiday: 'Holiday' }
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const FAR = new CalendarDate(2030, 12, 31)

const iso = (d: CalendarDate) => d.toString()
const inRange = (d: CalendarDate, r: DateRange | null) => Boolean(r && d.compare(r.start) >= 0 && d.compare(r.end) <= 0)

function EventPill({ e }: { e: CalEvent }) {
  return (
    <Popover>
      <Button size="sm" variant="ghost" className="h-auto min-h-0 w-full justify-start rounded-md p-0" aria-label={`${e.title}${e.time ? ` at ${e.time}` : ''}`}>
        <span className="flex w-full items-center gap-1.5 truncate rounded-md bg-surface-secondary py-0.5 ps-1.5 pe-1 text-start text-[11px] font-medium" style={{ boxShadow: `inset 2px 0 0 ${KIND_COLOR[e.kind]}` }}>
          {e.time && <span className="text-muted tabular-nums">{e.time}</span>}
          <span className="truncate">{e.title}</span>
        </span>
      </Button>
      <Popover.Content className="max-w-64">
        <Popover.Dialog>
          <Popover.Heading className="font-semibold">{e.title}</Popover.Heading>
          <p className="mt-1 text-sm text-muted">
            {e.date}
            {e.time ? ` · ${e.time}${e.end ? `–${e.end}` : ''}` : ' · all day'} · {KIND_LABEL[e.kind]}
          </p>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  )
}

/** Month calendar with a selectable date range: range highlight, agenda for the range, presets. */
export function CalendarPage() {
  const [focus, setFocus] = useState(APP_TODAY)
  const [events, setEvents] = useState<CalEvent[]>(seedEvents)
  const [creating, setCreating] = useState(false)
  const [range, setRange] = useState<DateRange | null>({ start: new CalendarDate(2026, 12, 7), end: new CalendarDate(2026, 12, 13) })
  const weeks = useMemo(() => {
    const first = new CalendarDate(focus.year, focus.month, 1)
    const offset = (first.toDate(getLocalTimeZone()).getDay() + 6) % 7
    const start = first.subtract({ days: offset })
    return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => start.add({ days: w * 7 + d })))
  }, [focus])
  const byDay = (d: CalendarDate) => events.filter((e) => e.date === iso(d))
  const agenda = events.filter((e) => range && e.date >= iso(range.start) && e.date <= iso(range.end)).sort((a, b) => (a.date + (a.time ?? '')).localeCompare(b.date + (b.time ?? '')))
  const monthName = focus.toDate(getLocalTimeZone()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  return (
    <AppLayout crumbs={[{ label: 'Workspace' }, { label: 'Calendar' }]}>
      <PageHeader
        pretitle="Workspace"
        title={monthName}
        description={range ? `${agenda.length} events in the selected range` : 'Pick a range to see its agenda'}
        actions={
          <>
            <DateRangeFilter value={range} onChange={setRange} today={APP_TODAY} maxValue={FAR} aria-label="Agenda range" />
            <div className="flex gap-1">
              <Button isIconOnly size="sm" variant="secondary" aria-label="Previous month" onPress={() => setFocus((f) => f.subtract({ months: 1 }))}>
                <ChevronLeft />
              </Button>
              <Button size="sm" variant="secondary" onPress={() => setFocus(APP_TODAY)}>
                Today
              </Button>
              <Button isIconOnly size="sm" variant="secondary" aria-label="Next month" onPress={() => setFocus((f) => f.add({ months: 1 }))}>
                <ChevronRight />
              </Button>
            </div>
            <Button size="sm" onPress={() => setCreating(true)}>
              <Plus />
              New event
            </Button>
          </>
        }
      />
      <div className="grid gap-4 xl:grid-cols-[1fr_20rem]">
        <Card className="overflow-hidden p-0">
          <table className="w-full table-fixed border-collapse" aria-label={monthName}>
            <thead>
              <tr>
                {WEEKDAYS.map((d) => (
                  <th key={d} scope="col" className="border-b border-separator px-3 py-2.5 text-start text-xs font-medium text-muted">
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week) => (
                <tr key={iso(week[0])}>
                  {week.map((d) => {
                    const items = byDay(d)
                    const outside = d.month !== focus.month
                    const isToday = d.compare(APP_TODAY) === 0
                    const sel = inRange(d, range)
                    return (
                      <td
                        key={iso(d)}
                        className={`h-28 border-e border-b border-separator p-1.5 align-top last:border-e-0 ${sel ? 'bg-accent-soft/60' : ''} ${outside ? 'text-muted' : ''}`}
                      >
                        <Button
                          isIconOnly
                          size="sm"
                          variant={isToday ? 'primary' : 'ghost'}
                          onPress={() => setRange({ start: d, end: d })}
                          aria-label={`Select ${d.toDate(getLocalTimeZone()).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`}
                          aria-current={isToday ? 'date' : undefined}
                          className="size-7 min-w-0 rounded-full text-xs tabular-nums"
                        >
                          {d.day}
                        </Button>
                        <div className="mt-1 flex flex-col gap-1">
                          {items.map((e) => (
                            <EventPill key={e.id} e={e} />
                          ))}
                        </div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <div className="flex flex-col gap-4">
          <Card>
            <Card.Content className="flex justify-center">
              <RangeCalendar
                aria-label="Select a date range"
                value={range}
                onChange={(r) => r && setRange({ start: new CalendarDate(r.start.year, r.start.month, r.start.day), end: new CalendarDate(r.end.year, r.end.month, r.end.day) })}
                focusedValue={focus}
                onFocusChange={(d) => setFocus(new CalendarDate(d.year, d.month, 1))}
                firstDayOfWeek="mon"
              >
                <RangeCalendar.Header>
                  <RangeCalendar.Heading />
                  <RangeCalendar.NavButton slot="previous" />
                  <RangeCalendar.NavButton slot="next" />
                </RangeCalendar.Header>
                <RangeCalendar.Grid>
                  <RangeCalendar.GridHeader>{(day) => <RangeCalendar.HeaderCell>{day}</RangeCalendar.HeaderCell>}</RangeCalendar.GridHeader>
                  <RangeCalendar.GridBody>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.GridBody>
                </RangeCalendar.Grid>
              </RangeCalendar>
            </Card.Content>
          </Card>
          <Card>
            <Card.Header>
              <Card.Title>Agenda</Card.Title>
              <Card.Description>{range ? `${range.start.toString()} → ${range.end.toString()}` : 'No range selected'}</Card.Description>
            </Card.Header>
            <Card.Content>
              {agenda.length === 0 ? (
                <p className="text-sm text-muted">Nothing scheduled in this range.</p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {agenda.map((e) => (
                    <li key={e.id} className="flex items-start gap-3">
                      <span className="mt-1 h-8 w-1 shrink-0 rounded-full" style={{ background: KIND_COLOR[e.kind] }} aria-hidden />
                      <span className="flex flex-col">
                        <span className="text-sm font-medium">{e.title}</span>
                        <span className="text-xs text-muted tabular-nums">
                          {e.date.slice(5).replace('-', '/')} {e.time ?? 'all day'} · {KIND_LABEL[e.kind]}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card.Content>
          </Card>
          <ul className="flex flex-wrap gap-3 px-1 text-xs text-muted" aria-label="Legend">
            {Object.entries(KIND_LABEL).map(([k, l]) => (
              <li key={k} className="flex items-center gap-1.5">
                <span className="h-3 w-1 rounded-full" style={{ background: KIND_COLOR[k as CalEvent['kind']] }} aria-hidden />
                {l}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <NewEventModal
        key={String(creating)}
        isOpen={creating}
        onOpenChange={setCreating}
        defaultDate={range?.start ?? APP_TODAY}
        onCreate={(e) => {
          setEvents((l) => [...l, e])
          const d = new CalendarDate(Number(e.date.slice(0, 4)), Number(e.date.slice(5, 7)), Number(e.date.slice(8, 10)))
          setFocus(d)
          if (!inRange(d, range)) setRange({ start: d, end: d })
        }}
      />
    </AppLayout>
  )
}
