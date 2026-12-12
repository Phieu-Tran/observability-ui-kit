import { useEffect, useRef, useState } from 'react'
import { Button, Dropdown, Label, Tabs, toast } from '@heroui/react'
import { EllipsisVertical } from '@gravity-ui/icons'
import type { BlockDoc } from '../types'
import { TaskList, TaskShortcuts, type TaskListItem } from './component'

const SEED: TaskListItem[] = [
  { id: 't1', group: 'Overdue', title: 'Rotate staging certificates', priority: 'urgent', due: 'Dec 8', overdue: true, assignee: { name: 'Mai Tran', initials: 'MT' }, tags: ['security'] },
  { id: 't2', group: 'This week', title: 'Write the INC-212 postmortem', priority: 'high', due: 'Dec 11', assignee: { name: 'Duc Nguyen', initials: 'DN' } },
  { id: 't3', group: 'This week', title: 'Review the checkout cache fix', priority: 'medium', due: 'Dec 12', assignee: { name: 'Mai Tran', initials: 'MT' }, tags: ['checkout'] },
  { id: 't4', group: 'This week', title: 'Update the on-call runbook', done: true, due: 'Dec 9' },
  { id: 't5', group: 'Later', title: 'Archive 2024 dashboards', priority: 'low' },
]

function Planner() {
  const [items, setItems] = useState(SEED)
  return (
    <TaskList
      items={items}
      onToggle={(id, done) => setItems((l) => l.map((t) => (t.id === id ? { ...t, done } : t)))}
      onAdd={(title) => setItems((l) => [...l, { id: `t${l.length + 1}`, group: 'Later', title }])}
      actions={(t) => (
        <Dropdown>
          <Button isIconOnly size="sm" variant="ghost" aria-label={`More for ${t.title}`} className="size-7 min-w-7">
            <EllipsisVertical />
          </Button>
          <Dropdown.Popover placement="bottom end">
            <Dropdown.Menu aria-label={`More for ${t.title}`} onAction={(k) => (k === 'delete' ? setItems((l) => l.filter((x) => x.id !== t.id)) : toast(`Edit ${t.title}`))}>
              <Dropdown.Item id="edit" textValue="Edit">
                <Label>Edit</Label>
              </Dropdown.Item>
              <Dropdown.Item id="delete" textValue="Delete" variant="danger">
                <Label>Delete</Label>
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      )}
    />
  )
}

const hours = (h: number) => new Date(Date.now() + h * 3_600_000)
const POWER: TaskListItem[] = [
  { id: 'p1', title: 'Prepare the release', dueAt: hours(5), due: 'Today', priority: 'high', color: 'var(--chart-1)' },
  { id: 'p2', title: 'Freeze the release branch', parentId: 'p1', dueAt: hours(2), due: 'Today' },
  { id: 'p3', title: 'Write the release notes', parentId: 'p1' },
  { id: 'p4', title: 'Rotate staging certificates', dueAt: hours(-30), due: 'Dec 10', priority: 'urgent', color: 'var(--chart-4)' },
  { id: 'p5', title: 'Book the team offsite', dueAt: hours(24 * 6), due: 'Next week' },
  { id: 'p6', title: 'Archive 2024 dashboards' },
]

/** Everything on: bulk selection, delete with undo and a trash, drag to nest, countdowns and keyboard shortcuts. */
function PowerList() {
  const [items, setItems] = useState(POWER)
  const [trash, setTrash] = useState<TaskListItem[]>([])
  // Undo runs later (toast, Ctrl + Z): read the latest trash through a ref.
  const trashNow = useRef(trash)
  useEffect(() => {
    trashNow.current = trash
  })
  const [view, setView] = useState<'tasks' | 'trash'>('tasks')
  const [open, setOpen] = useState<string | null>(null)
  // Deleting a parent takes its subtasks with it, as Todoist does.
  const del = (id: string) => {
    const gone = items.filter((t) => t.id === id || t.parentId === id)
    setItems((l) => l.filter((t) => !gone.includes(t)))
    setTrash((l) => [...l, ...gone.filter((g) => !l.some((x) => x.id === g.id))])
  }
  const restore = (id: string) => {
    const back = trashNow.current.filter((t) => t.id === id || t.parentId === id)
    setTrash((l) => l.filter((t) => !back.includes(t)))
    setItems((l) => [...l, ...back.filter((b) => !l.some((x) => x.id === b.id))])
  }
  return (
    <div className="flex w-full flex-col gap-3">
      <Tabs selectedKey={view} onSelectionChange={(k) => setView(k as 'tasks' | 'trash')}>
        <Tabs.ListContainer>
          <Tabs.List aria-label="View">
            <Tabs.Tab id="tasks">
              Tasks
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="trash">
              Trash ({trash.length})
              <Tabs.Indicator />
            </Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>
        {/* One panel per tab: each tab's aria-controls must point at a panel. */}
        <Tabs.Panel id="tasks" className="pt-3">
        <TaskList
          items={items}
          selectable
          shortcuts
          countdown
          undoable
          onOpen={setOpen}
          selectedId={open}
          onToggle={(id, done) => setItems((l) => l.map((t) => (t.id === id ? { ...t, done } : t)))}
          onDelete={del}
          onRestore={restore}
          onMakeSubtask={(id, parentId) => setItems((l) => l.map((t) => (t.id === id ? { ...t, parentId: parentId ?? undefined } : t)))}
          onAdd={(title) => setItems((l) => [...l, { id: `p${Date.now()}`, title }])}
        />
        </Tabs.Panel>
        <Tabs.Panel id="trash" className="pt-3">
          <TaskList aria-label="Trash" items={trash} deleted selectable onToggle={() => {}} onRestore={restore} emptyText="The trash is empty." />
        </Tabs.Panel>
      </Tabs>
      <p className="text-sm text-muted">Open: {open ?? 'none'} · click a row, then try J, K, X, E, Delete, Alt + →, Ctrl + Z, ?</p>
    </div>
  )
}

function Simple() {
  const [items, setItems] = useState<TaskListItem[]>([
    { id: 'a', title: 'Invite your team', done: true },
    { id: 'b', title: 'Connect a data source' },
    { id: 'c', title: 'Create your first alert rule' },
  ])
  return <TaskList aria-label="Setup" doneLast={false} items={items} onToggle={(id, done) => setItems((l) => l.map((t) => (t.id === id ? { ...t, done } : t)))} />
}

export const doc: BlockDoc = {
  slug: 'task-list',
  name: 'TaskList',
  group: 'Data',
  description:
    'A to-do list: check off tasks, see priority, due date (overdue in red with the word), assignee and tags, grouped, with done items sinking to the bottom and a quick-add field. Optional: subtasks under their parent, bulk selection with an action bar, delete with undo and a trash view, drag to nest, live countdowns and keyboard shortcuts.',
  covers: ['Tailwind Plus stacked lists', 'Tabler tasks', 'Todoist / Linear list view'],
  builtFrom: ['Checkbox', 'Chip', 'Avatar', 'Form', 'TextField'],
  props: [
    {
      component: 'TaskList',
      rows: [
        { name: 'items', type: 'TaskListItem[]', description: 'TaskRow tasks plus `group?` and `parentId?` (subtasks show indented under their parent, one level).' },
        { name: 'onToggle', type: '(id, done) => void', description: 'The parent updates the item.' },
        { name: 'onAdd', type: '(title) => void', description: 'Shows the quick-add field.' },
        { name: 'actions', type: '(task) => ReactNode', description: 'Per-row menu.' },
        { name: 'onOpen / selectedId', type: '(id) => void / string', description: 'Row click opens the task (only the checkbox ticks); the open one is highlighted.' },
        { name: 'undoable / draggable', type: 'boolean', description: 'Undo toast after ticking; rows can be dropped on a calendar.' },
        { name: 'doneLast', type: 'boolean', default: 'true', description: 'Done tasks move to the end of their group.' },
        { name: 'selectable / bulkSelectedIds / onBulkSelectionChange', type: 'boolean / string[] / (ids) => void', description: 'Bulk selection (Shift-click for a range, Ctrl / ⌘-click to add) with a bar: Complete, Delete, Select all, Clear; controlled or not.' },
        { name: 'bulkActions', type: '(ids, clear) => ReactNode', description: 'More buttons in the bulk bar (Move, Set priority).' },
        { name: 'onDelete / onRestore / deleted', type: '(id) => void / (id) => void / boolean', description: 'Delete on each row and in the bar, undone by the toast or Ctrl / ⌘ + Z; `deleted` makes the list a trash with Restore.' },
        { name: 'onMakeSubtask', type: '(id, parentId | null) => void', description: 'Drag a row onto another to nest it, onto the "top level" strip to un-nest it; Alt + → / ← from the keyboard. Tasks that have subtasks are not nested (one level).' },
        { name: 'countdown', type: 'boolean', description: 'Live countdown to each `dueAt`.' },
        { name: 'shortcuts', type: 'boolean', description: 'J / K or arrows move, Shift extends, X or Space picks, Ctrl + A all, Enter / O opens, E completes, Delete, Alt + → / ← nest, Ctrl + Z undoes, Esc clears, ? lists them (TaskShortcuts, also exported).' },
      ],
    },
  ],
  a11y: [
    'Each task is a labelled checkbox; overdue is said in words, not only red.',
    'A polite live region announces how many tasks are still open, and the bulk bar how many are picked.',
    'With `shortcuts`, the rows are one tab stop (roving focus): Tab reaches the list once, the keys move inside it; keys are ignored while typing in a field.',
    'Every drag has a keyboard path (Alt + arrows) and every hover button shows on focus and on touch screens.',
  ],
  demos: [
    { title: 'Grouped, with quick add and a row menu', Demo: Planner },
    { title: 'Bulk select, trash, subtasks, countdown and shortcuts', Demo: PowerList },
    { title: 'Short checklist', Demo: Simple },
    { title: 'The shortcut list on its own', Demo: () => <TaskShortcuts className="w-full max-w-md" /> },
  ],
}
