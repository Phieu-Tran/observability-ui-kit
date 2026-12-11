import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarDate, getLocalTimeZone } from '@internationalized/date'
import { Button, Card, RangeCalendar, ToggleButton, ToggleButtonGroup, toast } from '@heroui/react'
import { ChevronLeft, ChevronRight, LayoutSideContentRight, Plus } from '@gravity-ui/icons'
import { DateRangeFilter, type DateRange } from '../../composites/date-range-filter/component'
import { EventCalendar } from '../../composites/event-calendar/component'
import { TimeGrid, type TimeSlot } from '../../composites/time-grid/component'
import type { KitDragItem } from '../../composites/_dom/drag'
import { PlannerPanel, type PlannerItem } from '../../blocks/planner-panel/component'
import { NewEventModal } from '../blocks/NewEventModal'
import { PageHeader } from '../../blocks/page-header/component'
import { APP_TODAY } from '../blocks/TimeRangePicker'
import { fmtDate, NOW } from '../data/seed'
import { events as seedEvents, tasks, type CalEvent } from '../data/workspace'
import { AppLayout } from '../layout/AppLayout'

const KIND_COLOR: Record<CalEvent['kind'], string> = { meeting: 'var(--chart-1)', deploy: 'var(--chart-2)', oncall: 'var(--chart-3)', holiday: 'var(--chart-7)', task: 'var(--chart-4)' }
const KIND_LABEL: Record<CalEvent['kind'], string> = { meeting: 'Meeting', deploy: 'Release', oncall: 'On-call', holiday: 'Holiday', task: 'Planned task' }
const FAR = new CalendarDate(2030, 12, 31)

type View = 'month' | 'week' | 'work' | '3day' | 'day'
const VIEWS: { id: View; label: string; days: number }[] = [
  { id: 'month', label: 'Month', days: 0 },
  { id: 'week', label: 'Week', days: 7 },
  { id: 'work', label: '5 days', days: 5 },
  { id: '3day', label: '3 days', days: 3 },
  { id: 'day', label: 'Day', days: 1 },
]
/** Minutes per task by priority: what a dropped or scheduled task takes on the time grid. */
const LENGTH = { low: 30, medium: 30, high: 60, urgent: 60 } as const

const iso = (d: CalendarDate) => d.toString()
const inRange = (d: CalendarDate, r: DateRange | null) => Boolean(r && d.compare(r.start) >= 0 && d.compare(r.end) <= 0)
const toDate = (s: string) => new CalendarDate(Number(s.slice(0, 4)), Number(s.slice(5, 7)), Number(s.slice(8, 10)))
const mondayOf = (d: CalendarDate) => d.subtract({ days: (d.toDate(getLocalTimeZone()).getDay() + 6) % 7 })
const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

/** The first free slot of `len` minutes in working hours (09:00–18:00), from today on. */
function nextFree(events: CalEvent[], len: number, from: CalendarDate, after: number): TimeSlot {
  for (let i = 0; i < 14; i++) {
    const day = from.add({ days: i })
    const busy = events.filter((e) => e.date === iso(day) && e.time).map((e) => [toMin(e.time!), e.end ? toMin(e.end) : toMin(e.time!) + 60])
    for (let m = Math.max(9 * 60, i === 0 ? Math.ceil(after / 30) * 30 : 0); m + len <= 18 * 60; m += 30) {
      if (!busy.some(([s, e]) => m < e && m + len > s)) return { date: iso(day), time: hhmm(m), end: hhmm(m + len) }
    }
  }
  return { date: iso(from), time: '09:00', end: hhmm(9 * 60 + len) }
}

/**
 * Calendar with a month view and day / 3-day / 5-day / week time grids: create by double-clicking a day or dragging
 * across time, move and resize events by dragging, and plan open tasks from the side panel onto the calendar.
 */
export function CalendarPage() {
  const [params, setParams] = useSearchParams()
  const view = (VIEWS.find((v) => v.id === params.get('view'))?.id ?? 'month') as View
  const setView = (v: View) => setParams(v === 'month' ? {} : { view: v }, { replace: true })
  const [focus, setFocus] = useState(APP_TODAY)
  const [events, setEvents] = useState<CalEvent[]>(seedEvents)
  const [creating, setCreating] = useState<{ date: CalendarDate; time?: string; end?: string; allDay?: boolean } | null>(null)
  const [planning, setPlanning] = useState(true)
  const [range, setRange] = useState<DateRange | null>({ start: new CalendarDate(2026, 12, 7), end: new CalendarDate(2026, 12, 13) })
  const tz = getLocalTimeZone()
  const days = VIEWS.find((v) => v.id === view)!.days
  const start = view === 'week' || view === 'work' ? mondayOf(focus) : focus

  const agenda = events.filter((e) => range && e.date >= iso(range.start) && e.date <= iso(range.end)).sort((a, b) => (a.date + (a.time ?? '')).localeCompare(b.date + (b.time ?? '')))
  const planned = new Set(events.map((e) => e.taskId).filter(Boolean))
  const toPlan: PlannerItem[] = useMemo(
    () =>
      tasks
        .filter((t) => t.status !== 'done' && !planned.has(t.id))
        .map((t) => {
          const overdue = Boolean(t.due && t.due < NOW)
          const len = LENGTH[t.priority]
          return {
            id: t.id,
            title: t.title,
            group: overdue ? 'Overdue' : t.due ? 'Due soon' : 'No date',
            duration: len,
            color: t.priority === 'urgent' ? 'var(--danger)' : t.priority === 'high' ? 'var(--warning)' : 'var(--chart-4)',
            meta: `${t.id}${t.due ? ` · due ${fmtDate(t.due)}` : ''} · ${len} min`,
            overdue,
          }
        })
        .sort((a, b) => ['Overdue', 'Due soon', 'No date'].indexOf(a.group) - ['Overdue', 'Due soon', 'No date'].indexOf(b.group)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [events],
  )

  const title =
    view === 'month'
      ? focus.toDate(tz).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      : days === 1
        ? start.toDate(tz).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
        : `${start.toDate(tz).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${start
            .add({ days: days - 1 })
            .toDate(tz)
            .toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
  const shift = (dir: 1 | -1) => setFocus((f) => (view === 'month' ? f.add({ months: dir }) : f.add({ days: dir * days })))

  const update = (id: string, patch: Partial<CalEvent>) => setEvents((l) => l.map((e) => (e.id === id ? { ...e, ...patch } : e)))
  const planTask = (item: KitDragItem, slot: { date: string; time?: string; end?: string }) => {
    const task = tasks.find((t) => t.id === item.id)
    if (!task) return
    setEvents((l) => [...l, { id: `ev-${task.id}`, taskId: task.id, title: task.title, date: slot.date, time: slot.time, end: slot.end, kind: 'task' }])
    toast.success(`“${task.title}” planned for ${slot.date}${slot.time ? ` at ${slot.time}` : ''}`)
  }
  const schedule = (id: string) => {
    const item = toPlan.find((i) => i.id === id)
    if (!item) return
    const nowMin = NOW.getHours() * 60 + NOW.getMinutes()
    const slot = nextFree(events, item.duration ?? 30, APP_TODAY, nowMin)
    planTask(item, slot)
    if (view !== 'month') setFocus(toDate(slot.date))
  }

  return (
    <AppLayout crumbs={[{ label: 'Workspace' }, { label: 'Calendar' }]}>
      <PageHeader
        pretitle="Workspace"
        title={title}
        description={
          view === 'month'
            ? range
              ? `${agenda.length} events in the selected range · double-click a day to add, drag events between days`
              : 'Pick a range to see its agenda'
            : 'Drag across empty time to add, drag an event to move it, its bottom edge to resize it'
        }
        actions={
          <>
            <ToggleButtonGroup aria-label="View" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[view]} onSelectionChange={(k) => setView([...k][0] as View)}>
              {VIEWS.map((v, i) => (
                <ToggleButton key={v.id} id={v.id}>
                  {i > 0 && <ToggleButtonGroup.Separator />}
                  {v.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            {view === 'month' && <DateRangeFilter value={range} onChange={setRange} today={APP_TODAY} maxValue={FAR} aria-label="Agenda range" />}
            <div className="flex gap-1">
              <Button isIconOnly size="sm" variant="secondary" aria-label={view === 'month' ? 'Previous month' : 'Previous days'} onPress={() => shift(-1)}>
                <ChevronLeft />
              </Button>
              <Button size="sm" variant="secondary" onPress={() => setFocus(APP_TODAY)}>
                Today
              </Button>
              <Button isIconOnly size="sm" variant="secondary" aria-label={view === 'month' ? 'Next month' : 'Next days'} onPress={() => shift(1)}>
                <ChevronRight />
              </Button>
            </div>
            <ToggleButton size="sm" isSelected={planning} onChange={setPlanning} aria-label="Plan tasks">
              <LayoutSideContentRight />
              Plan
            </ToggleButton>
            <Button size="sm" onPress={() => setCreating({ date: range?.start ?? APP_TODAY })}>
              <Plus />
              New event
            </Button>
          </>
        }
      />
      <div className={`grid gap-4 ${planning || view === 'month' ? 'xl:grid-cols-[1fr_20rem]' : ''}`}>
        <Card className="overflow-hidden p-0">
          {view === 'month' ? (
            <EventCalendar
              month={focus}
              today={APP_TODAY}
              events={events.map((e) => ({ ...e, color: KIND_COLOR[e.kind], description: KIND_LABEL[e.kind] }))}
              selected={range}
              onDayPress={(d) => setRange({ start: d, end: d })}
              onCreate={(d) => setCreating({ date: d, allDay: true })}
              onEventMove={(id, d) => update(id, { date: iso(d) })}
              onDropItem={(item, d) => {
                const slot = nextFree(
                  events.filter((e) => e.date === iso(d)),
                  item.duration ?? 30,
                  d,
                  0,
                )
                planTask(item, slot.date === iso(d) ? slot : { date: iso(d) })
              }}
            />
          ) : (
            <TimeGrid
              start={start}
              days={days}
              today={APP_TODAY}
              now={hhmm(NOW.getHours() * 60 + NOW.getMinutes())}
              events={events.map((e) => ({ ...e, color: KIND_COLOR[e.kind], description: KIND_LABEL[e.kind] }))}
              height="calc(100vh - 16rem)"
              onEventChange={(id, s) => update(id, s)}
              onCreate={(s) => setCreating({ date: toDate(s.date), time: s.time, end: s.end })}
              onDropItem={(item, s) => planTask(item, s)}
              onEventPress={(e) => toast(`${e.title} · ${e.date}${e.time ? ` ${e.time}–${e.end ?? ''}` : ''}`)}
            />
          )}
        </Card>
        {(planning || view === 'month') && (
          <div className="flex flex-col gap-4">
            {planning && <PlannerPanel items={toPlan} onSchedule={schedule} onClose={() => setPlanning(false)} description="Drag a task onto a day or a time, or press Schedule to put it in the next free slot today." />}
            {view === 'month' && (
              <>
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
              </>
            )}
            <ul className="flex flex-wrap gap-3 px-1 text-xs text-muted" aria-label="Legend">
              {Object.entries(KIND_LABEL).map(([k, l]) => (
                <li key={k} className="flex items-center gap-1.5">
                  <span className="h-3 w-1 rounded-full" style={{ background: KIND_COLOR[k as CalEvent['kind']] }} aria-hidden />
                  {l}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {creating && (
        <NewEventModal
          isOpen
          onOpenChange={(o) => !o && setCreating(null)}
          defaultDate={creating.date}
          defaultStart={creating.time}
          defaultEnd={creating.end}
          defaultAllDay={creating.allDay}
          onCreate={(e) => {
            setEvents((l) => [...l, e])
            const d = toDate(e.date)
            setFocus(d)
            if (!inRange(d, range)) setRange({ start: d, end: d })
          }}
        />
      )}
    </AppLayout>
  )
}
