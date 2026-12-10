import { useState } from 'react'
import { CalendarDate, getLocalTimeZone } from '@internationalized/date'
import { Button, Card, RangeCalendar } from '@heroui/react'
import { ChevronLeft, ChevronRight, Plus } from '@gravity-ui/icons'
import { DateRangeFilter, type DateRange } from '../../composites/date-range-filter/component'
import { EventCalendar } from '../../composites/event-calendar/component'
import { NewEventModal } from '../blocks/NewEventModal'
import { PageHeader } from '../../blocks/page-header/component'
import { APP_TODAY } from '../blocks/TimeRangePicker'
import { events as seedEvents, type CalEvent } from '../data/workspace'
import { AppLayout } from '../layout/AppLayout'

const KIND_COLOR: Record<CalEvent['kind'], string> = { meeting: 'var(--chart-1)', deploy: 'var(--chart-2)', oncall: 'var(--chart-3)', holiday: 'var(--chart-7)' }
const KIND_LABEL: Record<CalEvent['kind'], string> = { meeting: 'Meeting', deploy: 'Release', oncall: 'On-call', holiday: 'Holiday' }
const FAR = new CalendarDate(2030, 12, 31)

const iso = (d: CalendarDate) => d.toString()
const inRange = (d: CalendarDate, r: DateRange | null) => Boolean(r && d.compare(r.start) >= 0 && d.compare(r.end) <= 0)


/** Month calendar with a selectable date range: range highlight, agenda for the range, presets. */
export function CalendarPage() {
  const [focus, setFocus] = useState(APP_TODAY)
  const [events, setEvents] = useState<CalEvent[]>(seedEvents)
  const [creating, setCreating] = useState(false)
  const [range, setRange] = useState<DateRange | null>({ start: new CalendarDate(2026, 12, 7), end: new CalendarDate(2026, 12, 13) })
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
          <EventCalendar
            month={focus}
            today={APP_TODAY}
            events={events.map((e) => ({ ...e, color: KIND_COLOR[e.kind], description: KIND_LABEL[e.kind] }))}
            selected={range}
            onDayPress={(d) => setRange({ start: d, end: d })}
          />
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
