import { useEffect, useRef, useState } from 'react'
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

const inHours = (h: number) => new Date(Date.now() + h * 3_600_000)

function Everything() {
  const [items, setItems] = useState<TaskRowTask[]>([
    { id: 'T-150', title: 'Renew the TLS certificate', dueAt: inHours(0.6), due: 'Today', color: 'var(--chart-4)', priority: 'urgent' },
    { id: 'T-151', title: 'Send the weekly report', dueAt: inHours(20), due: 'Tomorrow', color: 'var(--chart-1)' },
    { id: 'T-152', title: 'Plan the Q1 roadmap', dueAt: inHours(24 * 5), due: 'Next week' },
    { id: 'T-153', title: 'Close the INC-207 actions', dueAt: inHours(-50), due: 'Dec 9', priority: 'high' },
  ])
  const [picked, setPicked] = useState<string[]>([])
  const [trash, setTrash] = useState<TaskRowTask[]>([])
  const trashNow = useRef(trash)
  useEffect(() => {
    trashNow.current = trash
  })
  const del = (id: string) => {
    const t = items.find((x) => x.id === id)
    if (!t) return
    setItems((l) => l.filter((x) => x.id !== id))
    setTrash((l) => [...l, t])
  }
  const restore = (id: string) => {
    const t = trashNow.current.find((x) => x.id === id)
    if (!t) return
    setTrash((l) => l.filter((x) => x.id !== id))
    setItems((l) => [...l, t])
  }
  return (
    <div className="flex w-full flex-col gap-3">
      <ul aria-label="Tasks" className="w-full">
        {items.map((t) => (
          <TaskRow
            key={t.id}
            task={t}
            countdown
            undoable
            onToggle={(id, done) => setItems((l) => l.map((x) => (x.id === id ? { ...x, done } : x)))}
            onDelete={del}
            onRestore={restore}
            onBulkSelect={(id, on) => setPicked((l) => (on ? [...l, id] : l.filter((x) => x !== id)))}
            bulkSelected={picked.includes(t.id)}
            bulkMode={picked.length > 0}
          />
        ))}
      </ul>
      <p className="text-sm text-muted">Picked: {picked.length ? picked.join(', ') : 'none'}</p>
      {trash.length > 0 && (
        <ul aria-label="Trash" className="w-full rounded-lg bg-default/30">
          {trash.map((t) => (
            <TaskRow key={t.id} task={t} deleted onRestore={restore} />
          ))}
        </ul>
      )}
    </div>
  )
}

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
    'One task in a list: check it off, open it in a detail panel, pick it for a bulk action, delete and restore it, drag it onto a calendar or onto another task to nest it, and watch a live countdown to its deadline. Shows project, subtasks, length, tags, priority, due date (overdue in words), colour and assignee. TaskList is built from it.',
  covers: ['Todoist / Things task row', 'Linear issue row', 'Tailwind Plus stacked list item'],
  builtFrom: ['Checkbox', 'Button', 'Chip', 'Avatar', 'kit drag (setKitDrag)'],
  props: [
    {
      component: 'TaskRow',
      rows: [
        { name: 'task', type: 'TaskRowTask', description: '`{ id, title, done?, priority?, due?, overdue?, dueAt?, assignee?, tags?, project?, subtasks?, duration?, color? }`. `color` draws a slim bar at the start edge.' },
        { name: 'onToggle', type: '(id, done) => void', description: 'Shows the checkbox.' },
        { name: 'onOpen', type: '(id) => void', description: 'Clicking the row (anywhere but the checkbox, buttons and menus) or its title opens the task; pair it with TaskProperties in a side panel. Without it, the whole label ticks, as in a checklist.' },
        { name: 'undoable', type: 'boolean', description: 'Toast with Undo for 6 s after checking a task off or deleting it. Needs HeroUI `<Toast.Provider />`.' },
        { name: 'onBulkSelect / bulkSelected / bulkMode', type: '(id, on, { shiftKey, metaKey }) => void / boolean / boolean', description: 'Bulk selection: a Select checkbox at the end (on hover and focus). In `bulkMode` (some rows picked) the start checkbox selects and a row click picks instead of opening.' },
        { name: 'onDelete / onRestore / deleted', type: '(id) => void / (id) => void / boolean', description: 'Delete button (Undo restores it); a `deleted` row is in the trash and shows Restore instead of the checkbox.' },
        { name: 'onMakeSubtask / depth', type: '(id, parentId | null) => void / 0 | 1', description: 'Drag the row onto a top-level row to nest it; `depth` 1 indents a subtask, which accepts no drops.' },
        { name: 'countdown', type: 'boolean', description: 'Live countdown to `task.dueAt` ("1 h 20 min left", "2 d overdue"), red within an hour or late, amber within a day, accent within a week.' },
        { name: 'selected', type: 'boolean', description: 'The open task: highlighted, aria-current.' },
        { name: 'draggable', type: 'boolean', description: 'Drag onto TimeGrid / EventCalendar (`onDropItem` gets `{ id, kind: "task", title, duration }`).' },
        { name: 'actions / as', type: 'ReactNode / "li" | "div"', default: '— / "li"', description: 'Controls at the end; the element (put `li` rows in a `ul`).' },
      ],
    },
  ],
  a11y: [
    'With `onOpen`, the checkbox is named by the title and the title is a separate "Open …" button, so checking and opening are two targets.',
    'Overdue, subtasks and assignee are said in words, not only shown by colour or icon.',
    'Delete, Restore and Select are named after the task ("Delete Renew the TLS certificate"); the hover-only buttons show on focus and on touch screens.',
    'Dragging has keyboard paths: TaskList `shortcuts` (Alt + → / ←) nests and un-nests.',
  ],
  demos: [
    { title: 'Open, check off, drag', Demo: Openable },
    { title: 'Countdown, colour, bulk select, delete and restore', Demo: Everything },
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
