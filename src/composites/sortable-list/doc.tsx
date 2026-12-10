import { useState } from 'react'
import { Chip } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { SortableList } from './component'

const PEOPLE = [
  { id: 'mai', name: 'Mai Tran', role: 'Primary on-call' },
  { id: 'duc', name: 'Duc Do', role: 'Secondary' },
  { id: 'linh', name: 'Linh Bui', role: 'Engineering manager' },
  { id: 'huy', name: 'Huy Tanaka', role: 'Director' },
]

function Escalation() {
  const [list, setList] = useState(PEOPLE)
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <SortableList
        aria-label="Escalation order"
        items={list}
        getKey={(p) => p.id}
        getLabel={(p) => p.name}
        onReorder={setList}
        render={(p, { index }) => (
          <div className="flex items-center gap-3">
            <Chip size="sm" variant="soft">
              {index === 0 ? 'First' : `+${index * 10} min`}
            </Chip>
            <span className="flex flex-col">
              <span className="text-sm font-medium">{p.name}</span>
              <span className="text-xs text-muted">{p.role}</span>
            </span>
          </div>
        )}
      />
      <p className="text-sm text-muted">Order: {list.map((p) => p.name.split(' ')[0]).join(' → ')}</p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'sortable-list',
  name: 'SortableList',
  group: 'Inputs & feedback',
  description: 'Reorder a list by dragging the handle with a mouse, a finger or a pen, or from the keyboard: Space picks up, ↑/↓ moves, Space drops, Esc cancels and restores. Each step is announced.',
  covers: ['AntD drag sorting', 'dnd-kit sortable', 'Tabler sortable list'],
  builtFrom: ['pointer events (mouse, touch, pen)', 'live region', '@gravity-ui/icons'],
  props: [
    {
      component: 'SortableList',
      rows: [
        { name: 'items / getKey / render', type: 'T[] / (T) => string / (T, { index, picked }) => ReactNode', description: 'Data, stable keys, row content.' },
        { name: 'getLabel', type: '(T) => string', description: 'Name for the handle and announcements.' },
        { name: 'onReorder', type: '(items) => void', description: 'Called with the new order on every move.' },
        { name: 'aria-label', type: 'string', description: 'Name of the list.' },
      ],
    },
  ],
  a11y: [
    'Each handle is a button "Reorder Mai Tran, position 1 of 4" with instructions; aria-pressed while picked up.',
    'An assertive live region says where the item is after each move; Esc puts it back.',
  ],
  demos: [
    { title: 'Escalation order', Demo: Escalation },
    {
      title: 'Plain rows',
      Demo: () => {
        const [rows, setRows] = useState(['Overview', 'Metrics', 'Logs', 'Traces', 'Alerts'])
        return <SortableList aria-label="Sidebar order" items={rows} getKey={(r) => r} getLabel={(r) => r} onReorder={setRows} render={(r) => <span className="text-sm">{r}</span>} className="w-full max-w-xs" />
      },
    },
  ],
}
