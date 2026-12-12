import { useState } from 'react'
import { CalendarDate, CalendarDateTime, Time } from '@internationalized/date'
import type { BlockDoc } from '../types'
import { TaskProperties, toRRule, type TaskPropertiesValue, type TaskPropertyOption } from './component'

const STATUSES: TaskPropertyOption[] = [
  { id: 'todo', label: 'To do', color: 'var(--muted)' },
  { id: 'doing', label: 'In progress', color: 'var(--accent)' },
  { id: 'done', label: 'Done', color: 'var(--success)' },
]
const PRIORITIES: TaskPropertyOption[] = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium', color: 'var(--accent)' },
  { id: 'high', label: 'High', color: 'var(--warning)' },
  { id: 'urgent', label: 'Urgent', color: 'var(--danger)' },
]
const PEOPLE: TaskPropertyOption[] = [
  { id: 'mai', label: 'Mai Tran', initials: 'MT' },
  { id: 'duc', label: 'Duc Nguyen', initials: 'DN' },
]
const PROJECTS: TaskPropertyOption[] = [
  { id: 'rel', label: 'Reliability', color: 'var(--chart-1)' },
  { id: 'sec', label: 'Security', color: 'var(--chart-4)' },
]
const LABELS: TaskPropertyOption[] = [
  { id: 'backend', label: 'backend' },
  { id: 'infra', label: 'infra' },
  { id: 'docs', label: 'docs' },
]

const COLORS: TaskPropertyOption[] = [
  { id: 'blue', label: 'Blue', color: 'var(--chart-1)' },
  { id: 'orange', label: 'Orange', color: 'var(--chart-2)' },
  { id: 'teal', label: 'Teal', color: 'var(--chart-3)' },
  { id: 'violet', label: 'Violet', color: 'var(--chart-4)' },
  { id: 'pink', label: 'Pink', color: 'var(--chart-5)' },
  { id: 'red', label: 'Red', color: 'var(--chart-8)' },
]

function Planning() {
  const [value, setValue] = useState<TaskPropertiesValue>({
    due: new CalendarDate(2026, 12, 18),
    dueTime: new Time(17),
    color: 'blue',
    repeat: { freq: 'week', weekdays: [1, 3, 5] },
    planned: [{ id: 'b1', date: new CalendarDate(2026, 12, 17), start: new Time(9), end: new Time(10, 30) }],
    reminders: [{ id: 'r1', at: new CalendarDateTime(2026, 12, 18, 16, 45), before: 15 }],
  })
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <TaskProperties value={value} onChange={(p) => setValue((v) => ({ ...v, ...p }))} withTime colors={COLORS} repeats planned reminders={[0, 15, 60, 1440]} />
      <p className="font-mono text-xs text-muted">{value.repeat ? toRRule(value.repeat) : 'no repeat'}</p>
    </div>
  )
}

function Full() {
  const [value, setValue] = useState<TaskPropertiesValue>({ status: 'doing', priority: 'high', assignee: 'duc', due: new CalendarDate(2026, 12, 11), project: 'rel', labels: ['docs'], estimate: 60 })
  return (
    <div className="w-full max-w-sm">
      <TaskProperties value={value} onChange={(p) => setValue((v) => ({ ...v, ...p }))} statuses={STATUSES} priorities={PRIORITIES} people={PEOPLE} projects={PROJECTS} labels={LABELS} estimates={[15, 30, 60, 120]} />
    </div>
  )
}

export const doc: BlockDoc = {
  slug: 'task-properties',
  name: 'TaskProperties',
  group: 'Data',
  description:
    'The properties of one task, edited in place: status, priority, assignee, due date and time, repeat, project, colour, labels, estimate, planned time and reminders. For the detail panel or drawer next to a task list; rows appear only for the options you pass.',
  covers: ['Linear issue properties', 'Todoist task detail', 'Notion page properties'],
  builtFrom: ['Select', 'ListBox', 'DatePicker', 'Calendar', 'TagGroup', 'Avatar'],
  props: [
    {
      component: 'TaskProperties',
      rows: [
        { name: 'value', type: '{ status?, priority?, assignee?, due?, dueTime?, project?, labels?, estimate?, color?, repeat?, planned?, reminders? }', description: '`due` CalendarDate, `dueTime` Time, `estimate` minutes, `color` an id of `colors`, `repeat` TaskRepeat, `planned` `{ id, date, start, end }[]`, `reminders` `{ id, at: CalendarDateTime, before? }[]`.' },
        { name: 'onChange', type: '(patch) => void', description: 'Gets only the property that changed.' },
        { name: 'statuses / priorities / people / projects / labels', type: '{ id, label, color?, initials? }[]', description: 'Each list turns its row on.' },
        { name: 'estimates', type: 'number[]', description: 'Minutes to pick from.' },
        { name: 'colors', type: '{ id, label, color }[]', description: 'Colour swatches (a single-select toggle group with "No colour").' },
        { name: 'withTime', type: 'boolean', description: 'A 24-hour time field beside the due date.' },
        { name: 'repeats', type: 'boolean | TaskRepeatPreset[]', description: 'Repeat menu: daily, weekdays, weekly, every 2 weeks, monthly, yearly, custom (every n days / weeks / months / years, on chosen weekdays); counted from the due date or from completion; shows the next date. `toRRule`, `fromRRule`, `nextOccurrence` are exported.' },
        { name: 'planned', type: 'boolean', description: 'Planned time: blocks of time on given days, added with a date and start / end fields.' },
        { name: 'reminders', type: 'number[]', description: 'Minutes before the due time to offer (0 = at the due time; 09:00 when there is no due time), plus a custom date and time.' },
        { name: 'hideDue / isReadOnly / title', type: 'boolean / boolean / ReactNode | null', description: 'Hide the date row; lock editing; heading (null for none).' },
        { name: 'children', type: 'ReactNode', description: 'Custom rows after the built-in ones.' },
      ],
    },
  ],
  a11y: [
    'Every row is a labelled field (the label sits beside it); options say their name, colour dots are decoration.',
    'The due date has a separate "Clear date" button; labels are a multi-select tag group; colours are a radio group named by colour.',
    'Each planned block and reminder has its own "Remove …" button that says what it removes; an end before the start is announced.',
  ],
  demos: [
    { title: 'Every property', Demo: Full },
    { title: 'Colour, repeat, planned time and reminders', Demo: Planning },
    {
      title: 'Status and date only, read-only',
      Demo: () => (
        <div className="w-full max-w-sm">
          <TaskProperties title={null} isReadOnly value={{ status: 'done', due: new CalendarDate(2026, 12, 9) }} onChange={() => {}} statuses={STATUSES} />
        </div>
      ),
    },
  ],
}
