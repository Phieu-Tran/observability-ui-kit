import { useState } from 'react'
import { CalendarDate } from '@internationalized/date'
import type { BlockDoc } from '../types'
import { TaskProperties, type TaskPropertiesValue, type TaskPropertyOption } from './component'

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
    'The properties of one task, edited in place: status, priority, assignee, due date, project, labels and estimate. For the detail panel or drawer next to a task list; rows appear only for the options you pass.',
  covers: ['Linear issue properties', 'Todoist task detail', 'Notion page properties'],
  builtFrom: ['Select', 'ListBox', 'DatePicker', 'Calendar', 'TagGroup', 'Avatar'],
  props: [
    {
      component: 'TaskProperties',
      rows: [
        { name: 'value', type: '{ status?, priority?, assignee?, due?, project?, labels?, estimate? }', description: '`due` is a CalendarDate, `estimate` minutes.' },
        { name: 'onChange', type: '(patch) => void', description: 'Gets only the property that changed.' },
        { name: 'statuses / priorities / people / projects / labels', type: '{ id, label, color?, initials? }[]', description: 'Each list turns its row on.' },
        { name: 'estimates', type: 'number[]', description: 'Minutes to pick from.' },
        { name: 'hideDue / isReadOnly / title', type: 'boolean / boolean / ReactNode | null', description: 'Hide the date row; lock editing; heading (null for none).' },
        { name: 'children', type: 'ReactNode', description: 'Custom rows after the built-in ones.' },
      ],
    },
  ],
  a11y: ['Every row is a labelled field (the label sits beside it); options say their name, colour dots are decoration.', 'The due date has a separate "Clear date" button; labels are a multi-select tag group.'],
  demos: [
    { title: 'Every property', Demo: Full },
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
