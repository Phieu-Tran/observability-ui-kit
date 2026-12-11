import { useState } from 'react'
import type { BlockDoc } from '../types'
import { PlannerPanel, type PlannerItem } from './component'

const ITEMS: PlannerItem[] = [
  { id: 'T-142', title: 'Rotate staging certificates', group: 'Overdue', meta: 'Due Dec 8 · 30 min', overdue: true, duration: 30, color: 'var(--chart-4)' },
  { id: 'T-141', title: 'Write the INC-212 postmortem', group: 'This week', meta: 'Due Dec 11 · 1 h', duration: 60, color: 'var(--chart-1)' },
  { id: 'T-145', title: 'Review the checkout cache fix', group: 'This week', meta: 'Due Dec 12', color: 'var(--chart-2)' },
  { id: 'T-150', title: 'Archive 2024 dashboards', group: 'No date', color: 'var(--chart-7)' },
]

function Scheduling() {
  const [items, setItems] = useState(ITEMS)
  const [planned, setPlanned] = useState<string[]>([])
  return (
    <div className="flex w-full flex-col gap-2 sm:max-w-xs">
      <PlannerPanel
        items={items}
        searchable
        onSchedule={(id) => {
          setPlanned((p) => [...p, items.find((i) => i.id === id)!.title])
          setItems((l) => l.filter((i) => i.id !== id))
        }}
        onClose={() => setItems(ITEMS)}
      />
      <p className="text-sm text-muted">Scheduled: {planned.join(', ') || 'nothing yet'}</p>
    </div>
  )
}

export const doc: BlockDoc = {
  slug: 'planner-panel',
  name: 'PlannerPanel',
  group: 'Data',
  description: 'A side panel of tasks still to plan, grouped and searchable: drag one onto a TimeGrid or EventCalendar beside it, or press Schedule to let the app place it.',
  covers: ['Sunsama / Akiflow planning sidebar', 'Todoist "Plan" panel', 'Google Calendar tasks panel'],
  builtFrom: ['Card', 'SearchField', 'Button', 'kit drag (setKitDrag)'],
  props: [
    {
      component: 'PlannerPanel',
      rows: [
        { name: 'items', type: 'PlannerItem[]', description: '`{ id, title, group?, duration?, color?, meta?, overdue? }`; `duration` sets the event length on a TimeGrid.' },
        { name: 'onSchedule', type: '(id) => void', description: 'The Schedule button: the app picks the slot (next free time today). The keyboard and touch path.' },
        { name: 'onOpen / onClose', type: '(id) => void / () => void', description: 'Open a task; show a close button.' },
        { name: 'title / description / emptyText', type: 'ReactNode', description: 'Default: "Plan" and a line that explains drag and Schedule.' },
        { name: 'searchable', type: 'boolean', default: 'more than 6 items', description: 'Search box (accent-insensitive).' },
      ],
    },
  ],
  a11y: ['A named complementary region; groups are lists named by their heading.', 'Dragging is a shortcut: every item has a "Schedule …" button, so keyboard and touch users can plan too.'],
  demos: [
    { title: 'Schedule with the button (or drag onto a calendar)', Demo: Scheduling },
    {
      title: 'Empty',
      Demo: () => (
        <div className="w-full sm:max-w-xs">
          <PlannerPanel items={[]} />
        </div>
      ),
    },
  ],
}
