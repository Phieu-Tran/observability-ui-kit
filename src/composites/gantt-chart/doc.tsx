import { useState } from 'react'
import { toast } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { GanttChart, type GanttTask } from './component'

const D = (offset: number) => {
  const d = new Date(2026, 11, 12)
  d.setDate(d.getDate() + offset)
  return d
}

const LAUNCH: GanttTask[] = [
  { id: 'brief', name: 'Write the brief', group: 'Plan', start: D(-14), end: D(-10), progress: 100, meta: 'Mai' },
  { id: 'research', name: 'User interviews', group: 'Plan', start: D(-11), end: D(-4), progress: 100, dependsOn: ['brief'], meta: 'Linh' },
  { id: 'design', name: 'Design flows', group: 'Build', start: D(-5), end: D(3), progress: 60, dependsOn: ['research'], meta: 'Mai' },
  { id: 'api', name: 'Billing API', group: 'Build', start: D(-3), end: D(9), progress: 35, meta: 'Duc' },
  { id: 'ui', name: 'Checkout UI', group: 'Build', start: D(2), end: D(12), progress: 10, dependsOn: ['design'], meta: 'Huy' },
  { id: 'qa', name: 'QA and fixes', group: 'Ship', start: D(10), end: D(17), dependsOn: ['api', 'ui'], meta: 'An' },
  { id: 'launch', name: 'Launch', group: 'Ship', start: D(19), end: D(19), milestone: true, dependsOn: ['qa'] },
]

function Editable() {
  const [tasks, setTasks] = useState(LAUNCH)
  return (
    <GanttChart
      aria-label="Checkout launch"
      tasks={tasks}
      today={D(0)}
      onTaskChange={(id, start, end) => setTasks((list) => list.map((tk) => (tk.id === id ? { ...tk, start, end } : tk)))}
      onTaskPress={(tk) => toast(tk.name)}
    />
  )
}

export const doc: CompositeDoc = {
  slug: 'gantt-chart',
  name: 'GanttChart',
  group: 'Data display',
  description: 'A project schedule: tasks as bars on days, weeks or months, grouped in rows, with progress, milestones, dependency arrows and a today line. Drag a bar to move it or its end to stretch it; from the keyboard, ← → move a focused task and Shift + ← → change its end.',
  covers: ['Jira / Monday / Asana timeline', 'AntD-style Gantt', 'frappe-gantt', 'DHTMLX Gantt (basics)'],
  builtFrom: ['ToggleButtonGroup', 'semantic tokens', 'chart palette'],
  props: [
    {
      component: 'GanttChart',
      rows: [
        { name: 'tasks', type: '{ id, name, start, end, progress?, group?, dependsOn?, milestone?, slot?, meta? }[]', description: 'Dates as "YYYY-MM-DD" or Date; whole days, end included.' },
        { name: 'scale / defaultScale / onScaleChange', type: '"day" | "week" | "month"', default: '"week"', description: 'Zoom level; scaleToggle shows the switch.' },
        { name: 'onTaskChange', type: '(id, start, end) => void', description: 'Turns on dragging and keyboard editing.' },
        { name: 'onTaskPress', type: '(task) => void', description: 'Click or Enter on a bar.' },
        { name: 'today / from / to', type: 'Date', description: 'Today line and the visible range.' },
        { name: 'listWidth / rowHeight / maxHeight', type: 'number', default: '220 / 40 / 520', description: 'Layout.' },
      ],
    },
  ],
  a11y: ['Each bar is a focusable button named with its dates and progress; moves are announced.', 'The task names stay pinned at the start while the timeline scrolls; dependency arrows are decoration, the order is in the data.'],
  demos: [
    { title: 'Launch plan you can edit', description: 'Drag bars, stretch their ends, or focus one and use the arrows.', Demo: Editable },
    { title: 'Read-only, by month', Demo: () => <GanttChart tasks={LAUNCH} today={D(0)} defaultScale="month" scaleToggle={false} maxHeight={320} /> },
  ],
}
