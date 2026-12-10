import { useState } from 'react'
import { Avatar, Chip, toast } from '@heroui/react'
import type { BlockDoc } from '../types'
import { KanbanBoard } from './component'

interface Card {
  id: string
  title: string
  status: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  initials: string
  due?: string
}

const TONE = { low: 'default', medium: 'accent', high: 'warning', urgent: 'danger' } as const

const SEED: Card[] = [
  { id: 'T-101', title: 'Rotate staging certificates', status: 'todo', priority: 'urgent', initials: 'MT', due: 'Dec 8' },
  { id: 'T-102', title: 'Postmortem for INC-212', status: 'doing', priority: 'high', initials: 'DN', due: 'Dec 11' },
  { id: 'T-103', title: 'Cache warm-up for checkout', status: 'doing', priority: 'medium', initials: 'LP' },
  { id: 'T-104', title: 'Alert on queue depth', status: 'doing', priority: 'medium', initials: 'HL' },
  { id: 'T-105', title: 'Update the on-call runbook', status: 'done', priority: 'low', initials: 'MT' },
]

const Body = ({ c }: { c: Card }) => (
  <>
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="font-mono text-xs text-muted">{c.id}</span>
      <Chip size="sm" variant="soft" color={TONE[c.priority]}>
        {c.priority}
      </Chip>
    </div>
    <div className="flex items-center justify-between text-xs text-muted">
      <span>{c.due ? `Due ${c.due}` : 'No due date'}</span>
      <Avatar size="sm" className="size-6" aria-hidden>
        <Avatar.Fallback className="text-[10px]">{c.initials}</Avatar.Fallback>
      </Avatar>
    </div>
  </>
)

function Board({ limit }: { limit?: boolean }) {
  const [cards, setCards] = useState(SEED)
  return (
    <KanbanBoard
      columns={[
        { id: 'todo', title: 'To do' },
        { id: 'doing', title: 'In progress', limit: limit ? 2 : undefined },
        { id: 'done', title: 'Done' },
      ]}
      items={cards}
      getId={(c) => c.id}
      getColumn={(c) => c.status}
      getTitle={(c) => c.title}
      renderCard={(c) => <Body c={c} />}
      onMove={(id, to) => setCards((l) => l.map((c) => (c.id === id ? { ...c, status: to } : c)))}
      onAdd={limit ? undefined : (col) => void toast(`New card in ${col}`)}
    />
  )
}

export const doc: BlockDoc = {
  slug: 'kanban-board',
  name: 'KanbanBoard',
  group: 'Data',
  description: 'Columns of cards that move by drag and drop, or with the card\'s "Move to" menu on keyboard and touch. Optional work-in-progress limits and an add button per column.',
  covers: ['Tabler kanban', 'Trello-style board', 'AntD drag and drop board recipe'],
  builtFrom: ['Card', 'Dropdown', 'Button', 'native drag and drop'],
  props: [
    {
      component: 'KanbanBoard<T>',
      rows: [
        { name: 'columns', type: '{ id; title; limit? }[]', description: 'In order. Above `limit` the count turns to a warning.' },
        { name: 'items / getId / getColumn / getTitle', type: 'T[] / (item) => string', description: 'Your records and how to read them.' },
        { name: 'renderCard', type: '(item) => ReactNode', description: 'Card body under the title.' },
        { name: 'onMove', type: '(id, column) => void', description: 'From a drop or the menu; the parent updates the item.' },
        { name: 'onAdd', type: '(column) => void', description: 'Adds a + button to each column header.' },
        { name: 'columnWidth', type: 'string', default: '"16rem"', description: 'Minimum column width; the board scrolls sideways below it.' },
      ],
    },
  ],
  a11y: [
    'Drag and drop is mouse only, so every card has a named "Move …" menu listing the other columns.',
    'Columns are named sections with a heading and a count; "over the limit" is said in words.',
  ],
  demos: [
    { title: 'Board with add buttons', Demo: () => <Board /> },
    { title: 'Work-in-progress limit', description: 'In progress allows 2; it shows 3 / 2 in the warning color.', Demo: () => <Board limit /> },
  ],
}
