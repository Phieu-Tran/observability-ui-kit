import { useState } from 'react'
import type { BlockDoc } from '../types'
import { TaskRow, type TaskRowTask } from './component'

const TASKS: TaskRowTask[] = [
  {
    id: 'T-141',
    title: 'Write the INC-212 postmortem',
    priority: 'high',
    due: 'Dec 11',
    project: { name: 'Reliability', color: 'var(--chart-1)' },
    subtasks: { done: 2, total: 5 },
    duration: 60,
    assignee: { name: 'Duc Nguyen', initials: 'DN' },
  },
  { id: 'T-142', title: 'Rotate staging certificates', priority: 'urgent', due: 'Dec 8', overdue: true, project: { name: 'Security', color: 'var(--chart-4)' }, tags: ['infra'] },
  { id: 'T-143', title: 'Update the on-call runbook', done: true, due: 'Dec 9', project: { name: 'Reliability', color: 'var(--chart-1)' } },
]

function Openable() {
  const [items, setItems] = useState(TASKS)
  const [open, setOpen] = useState<string | null>('T-141')
  return (
    <div className="flex w-full flex-col gap-2">
      <ul aria-label="Tasks" className="w-full">
        {items.map((t) => (
          <TaskRow key={t.id} task={t} selected={open === t.id} onOpen={setOpen} undoable onToggle={(id, done) => setItems((l) => l.map((x) => (x.id === id ? { ...x, done } : x)))} draggable />
        ))}
      </ul>
      <p className="text-sm text-muted">Open: {open ?? 'none'}</p>
    </div>
  )
}

export const doc: BlockDoc = {
  slug: 'task-row',
  name: 'TaskRow',
  group: 'Data',
  description:
    'One task in a list: check it off, open it in a detail panel, drag it onto a calendar. Shows project, subtasks, length, tags, priority, due date (overdue in words) and assignee. TaskList is built from it.',
  covers: ['Todoist / Things task row', 'Linear issue row', 'Tailwind Plus stacked list item'],
  builtFrom: ['Checkbox', 'Button', 'Chip', 'Avatar', 'kit drag (setKitDrag)'],
  props: [
    {
      component: 'TaskRow',
      rows: [
        { name: 'task', type: 'TaskRowTask', description: '`{ id, title, done?, priority?, due?, overdue?, assignee?, tags?, project?, subtasks?, duration? }`.' },
        { name: 'onToggle', type: '(id, done) => void', description: 'Shows the checkbox.' },
        { name: 'onOpen', type: '(id) => void', description: 'Clicking the row (anywhere but the checkbox, buttons and menus) or its title opens the task; pair it with TaskProperties in a side panel. Without it, the whole label ticks, as in a checklist.' },
        { name: 'undoable', type: 'boolean', description: 'Toast with Undo for 6 s after checking a task off. Needs HeroUI `<Toast.Provider />`.' },
        { name: 'selected', type: 'boolean', description: 'The open task: highlighted, aria-current.' },
        { name: 'draggable', type: 'boolean', description: 'Drag onto TimeGrid / EventCalendar (`onDropItem` gets `{ id, kind: "task", title, duration }`).' },
        { name: 'actions / as', type: 'ReactNode / "li" | "div"', default: '— / "li"', description: 'Controls at the end; the element (put `li` rows in a `ul`).' },
      ],
    },
  ],
  a11y: [
    'With `onOpen`, the checkbox is named by the title and the title is a separate "Open …" button, so checking and opening are two targets.',
    'Overdue, subtasks and assignee are said in words, not only shown by colour or icon.',
  ],
  demos: [
    { title: 'Open, check off, drag', Demo: Openable },
    {
      title: 'Read-only row',
      Demo: () => (
        <div className="w-full">
          <TaskRow as="div" task={TASKS[1]} />
        </div>
      ),
    },
  ],
}
