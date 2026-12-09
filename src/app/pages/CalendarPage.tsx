import { useMemo, useState } from 'react'
import { CalendarDate, getLocalTimeZone } from '@internationalized/date'
import { Button, Calendar, Card, Chip, Popover } from '@heroui/react'
import { ChevronLeft, ChevronRight } from '@gravity-ui/icons'
import { PageHeader } from '../blocks/PageHeader'
import { events, type CalEvent } from '../data/workspace'
import { AppLayout } from '../layout/AppLayout'

const KIND_TONE = { meeting: 'accent', deploy: 'warning', oncall: 'success', holiday: 'default' } as const
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const iso = (d: CalendarDate) => d.toString()

/** Month view with events (Tabler fullcalendar) plus HeroUI Calendar as the date navigator. */
export function CalendarPage() {
  const [focus, setFocus] = useState(new CalendarDate(2026, 12, 9))
  const todayStr = '2026-12-09'
  const weeks = useMemo(() => {
    const first = new CalendarDate(focus.year, focus.month, 1)
    const offset = (first.toDate(getLocalTimeZone()).getDay() + 6) % 7
    const start = first.subtract({ days: offset })
    return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => start.add({ days: w * 7 + d })))
  }, [focus])
  const byDay = (d: CalendarDate) => events.filter((e) => e.date === iso(d))
  const monthName = focus.toDate(getLocalTimeZone()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  return (
    <AppLayout crumbs={[{ label: 'Workspace' }, { label: 'Calendar' }]}>
      <PageHeader
        pretitle="Workspace"
        title={monthName}
        actions={
          <div className="flex gap-1">
            <Button isIconOnly size="sm" variant="secondary" aria-label="Previous month" onPress={() => setFocus((f) => f.subtract({ months: 1 }))}>
              <ChevronLeft />
            </Button>
            <Button size="sm" variant="secondary" onPress={() => setFocus(new CalendarDate(2026, 12, 9))}>
              Today
            </Button>
            <Button isIconOnly size="sm" variant="secondary" aria-label="Next month" onPress={() => setFocus((f) => f.add({ months: 1 }))}>
              <ChevronRight />
            </Button>
          </div>
        }
      />
      <div className="grid gap-4 xl:grid-cols-[1fr_18rem]">
        <Card className="overflow-hidden p-0">
          <table className="w-full table-fixed border-collapse" aria-label={monthName}>
            <thead>
              <tr>
                {WEEKDAYS.map((d) => (
                  <th key={d} scope="col" className="border-b border-separator px-2 py-2 text-start text-xs font-medium text-muted">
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
                    const isToday = iso(d) === todayStr
                    return (
                      <td key={iso(d)} className={`h-24 border-e border-b border-separator p-1.5 align-top ${outside ? 'bg-surface-secondary/50 text-muted' : ''}`}>
                        <span className={`inline-flex size-6 items-center justify-center rounded-full text-xs ${isToday ? 'bg-accent font-semibold text-accent-foreground' : ''}`} aria-current={isToday ? 'date' : undefined}>
                          {d.day}
                        </span>
                        <div className="mt-1 flex flex-col gap-1">
                          {items.map((e) => (
                            <EventChip key={e.id} e={e} />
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
              <Calendar aria-label="Jump to date" value={focus} onChange={(d) => setFocus(new CalendarDate(d.year, d.month, d.day))}>
                <Calendar.Header>
                  <Calendar.Heading />
                  <Calendar.NavButton slot="previous" />
                  <Calendar.NavButton slot="next" />
                </Calendar.Header>
                <Calendar.Grid>
                  <Calendar.GridHeader>{(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}</Calendar.GridHeader>
                  <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
                </Calendar.Grid>
              </Calendar>
            </Card.Content>
          </Card>
          <Card>
            <Card.Header>
              <Card.Title>Upcoming</Card.Title>
            </Card.Header>
            <Card.Content className="flex flex-col gap-2">
              {[...events]
                .filter((e) => e.date >= todayStr)
                .sort((a, b) => a.date.localeCompare(b.date))
                .slice(0, 5)
                .map((e) => (
                  <div key={e.id} className="flex items-center justify-between gap-2 text-sm">
                    <span>{e.title}</span>
                    <span className="text-xs text-muted tabular-nums">
                      {e.date.slice(5)} {e.time}
                    </span>
                  </div>
                ))}
            </Card.Content>
          </Card>
        </div>
      </div>
    </AppLayout>
  )
}

function EventChip({ e }: { e: CalEvent }) {
  return (
    <Popover>
      <Button size="sm" variant="ghost" className="h-auto min-h-0 justify-start p-0" aria-label={`${e.title}${e.time ? ` at ${e.time}` : ''}`}>
        <Chip size="sm" variant="soft" color={KIND_TONE[e.kind]} className="max-w-full truncate">
          {e.time && <span className="tabular-nums">{e.time}</span>} {e.title}
        </Chip>
      </Button>
      <Popover.Content className="max-w-64">
        <Popover.Dialog>
          <Popover.Heading className="font-semibold">{e.title}</Popover.Heading>
          <p className="mt-1 text-sm text-muted">
            {e.date}
            {e.time ? ` · ${e.time}` : ' · all day'} · {e.kind}
          </p>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  )
}
