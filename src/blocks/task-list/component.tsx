'use client'

import { useState, type ReactNode } from 'react'
import { Form, Input, TextField } from '@heroui/react'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'
import { TaskRow, type TaskPriority, type TaskRowTask } from '../task-row/component'

export type { TaskPriority }

export interface TaskListItem extends TaskRowTask {
  /** Group heading: "Overdue", "This week", a project name. */
  group?: string
}

export interface TaskListProps extends DomProps {
  items: TaskListItem[]
  onToggle: (id: string, done: boolean) => void
  /** Shows an "Add a task" field at the end; Enter adds. */
  onAdd?: (title: string) => void
  /** Per-row controls at the end (a menu). */
  actions?: (task: TaskListItem) => ReactNode
  /** Titles become buttons that open the task (with TaskProperties in a side panel or drawer). */
  onOpen?: (id: string) => void
  /** The task that is open, highlighted. */
  selectedId?: string | null
  /** Toast with Undo after checking a task off (needs HeroUI `<Toast.Provider />`). */
  undoable?: boolean
  /** Rows can be dragged onto TimeGrid or EventCalendar. */
  draggable?: boolean
  /** Done tasks move to the end of their group. */
  doneLast?: boolean
  emptyText?: ReactNode
  'aria-label'?: string
  className?: string
}

/** A checklist of tasks (TaskRow) with priority, due date, assignee and tags, grouped, with a quick-add field (Tailwind Plus stacked lists, Todoist-style list view). */
export function TaskList({ items, onToggle, onAdd, actions, onOpen, selectedId, draggable, undoable, doneLast = true, emptyText, 'aria-label': ariaLabel, className, ...rest }: TaskListProps) {
  const { t: say } = useKitI18n()
  const [draft, setDraft] = useState('')
  const groups: { name?: string; items: TaskListItem[] }[] = []
  for (const t of items) {
    const g = groups.find((x) => x.name === t.group)
    if (g) g.items.push(t)
    else groups.push({ name: t.group, items: [t] })
  }
  if (doneLast) for (const g of groups) g.items.sort((a, b) => Number(Boolean(a.done)) - Number(Boolean(b.done)))
  const open = items.filter((t) => !t.done).length
  return (
    <section {...rest} aria-label={ariaLabel ?? say('task.list')} className={['flex w-full flex-col gap-4', className].filter(Boolean).join(' ')}>
      {items.length === 0 && <p className="text-sm text-muted">{emptyText ?? say('task.empty')}</p>}
      {groups.map((g, gi) => (
        <div key={(g.name ?? '') + gi} className="flex flex-col">
          {g.name && (
            <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted uppercase">
              {g.name}
              <span className="tabular-nums">{g.items.filter((t) => !t.done).length}</span>
            </h3>
          )}
          <ul aria-label={g.name}>
            {g.items.map((t) => (
              <TaskRow key={t.id} task={t} onToggle={onToggle} onOpen={onOpen} selected={selectedId === t.id} draggable={draggable} undoable={undoable} actions={actions?.(t)} />
            ))}
          </ul>
        </div>
      ))}
      {onAdd && (
        <Form
          onSubmit={(e) => {
            e.preventDefault()
            const title = draft.trim()
            if (!title) return
            onAdd(title)
            setDraft('')
          }}
        >
          <TextField aria-label={say('task.add')} value={draft} onChange={setDraft} className="w-full">
            <Input placeholder={say('task.addHint')} />
          </TextField>
        </Form>
      )}
      <p className="sr-only" aria-live="polite">
        {open} open
      </p>
    </section>
  )
}
