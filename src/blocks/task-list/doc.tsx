import { useState } from 'react'
import { Button, Dropdown, Label, toast } from '@heroui/react'
import { EllipsisVertical } from '@gravity-ui/icons'
import type { BlockDoc } from '../types'
import { TaskList, type TaskListItem } from './component'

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
  description: 'A to-do list: check off tasks, see priority, due date (overdue in red with the word), assignee and tags, grouped, with done items sinking to the bottom and a quick-add field.',
  covers: ['Tailwind Plus stacked lists', 'Tabler tasks', 'Todoist / Linear list view'],
  builtFrom: ['Checkbox', 'Chip', 'Avatar', 'Form', 'TextField'],
  props: [
    {
      component: 'TaskList',
      rows: [
        { name: 'items', type: 'TaskListItem[]', description: '`{ id, title, done?, priority?, due?, overdue?, assignee?, tags?, group? }`.' },
        { name: 'onToggle', type: '(id, done) => void', description: 'The parent updates the item.' },
        { name: 'onAdd', type: '(title) => void', description: 'Shows the quick-add field.' },
        { name: 'actions', type: '(task) => ReactNode', description: 'Per-row menu.' },
        { name: 'onOpen / selectedId', type: '(id) => void / string', description: 'Row click opens the task (only the checkbox ticks); the open one is highlighted.' },
        { name: 'undoable / draggable', type: 'boolean', description: 'Undo toast after ticking; rows can be dropped on a calendar.' },
        { name: 'doneLast', type: 'boolean', default: 'true', description: 'Done tasks move to the end of their group.' },
      ],
    },
  ],
  a11y: ['Each task is a labelled checkbox; overdue is said in words, not only red.', 'A polite live region announces how many tasks are still open.'],
  demos: [
    { title: 'Grouped, with quick add and a row menu', Demo: Planner },
    { title: 'Short checklist', Demo: Simple },
  ],
}
