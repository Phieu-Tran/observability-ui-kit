'use client'

import { useState, type ReactNode } from 'react'
import { Avatar, Checkbox, Chip, Form, Input, Label, TextField } from '@heroui/react'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface TaskListItem {
  id: string
  title: string
  done?: boolean
  priority?: TaskPriority
  /** Already formatted: "Dec 12", "Tomorrow". */
  due?: string
  overdue?: boolean
  assignee?: { name: string; initials: string }
  tags?: string[]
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
  /** Done tasks move to the end of their group. */
  doneLast?: boolean
  emptyText?: ReactNode
  'aria-label'?: string
  className?: string
}

const TONE = { low: 'default', medium: 'accent', high: 'warning', urgent: 'danger' } as const

function Row({ t, onToggle, actions }: { t: TaskListItem; onToggle: TaskListProps['onToggle']; actions?: TaskListProps['actions'] }) {
  const { t: say } = useKitI18n()
  return (
    <li className="flex flex-wrap items-start gap-x-3 gap-y-1 border-b border-separator py-2.5 last:border-b-0">
      <Checkbox isSelected={Boolean(t.done)} onChange={(v) => onToggle(t.id, v)} className="mt-0.5 min-w-0 flex-1 basis-52">
        <Checkbox.Content>
          <Checkbox.Control>
            <Checkbox.Indicator />
          </Checkbox.Control>
          <Label className={t.done ? 'text-muted line-through' : undefined}>{t.title}</Label>
        </Checkbox.Content>
      </Checkbox>
      <div className="ms-auto flex shrink-0 flex-wrap items-center justify-end gap-1.5">
        {t.tags?.map((g) => (
          <Chip key={g} size="sm" variant="secondary" className="hidden sm:inline-flex">
            {g}
          </Chip>
        ))}
        {t.priority && !t.done && (
          <Chip size="sm" variant="soft" color={TONE[t.priority]}>
            {t.priority}
          </Chip>
        )}
        {t.due && <span className={`text-xs tabular-nums ${t.overdue && !t.done ? 'font-medium text-danger' : 'text-muted'}`}>{t.overdue && !t.done ? say('task.overdue', { due: t.due }) : t.due}</span>}
        {t.assignee && (
          <Avatar size="sm" className="size-6" aria-label={say('task.assigned', { name: t.assignee.name })}>
            <Avatar.Fallback className="text-[10px]">{t.assignee.initials}</Avatar.Fallback>
          </Avatar>
        )}
        {actions?.(t)}
      </div>
    </li>
  )
}

/** A checklist of tasks with priority, due date, assignee and tags, grouped, with a quick-add field (Tailwind Plus stacked lists, Todoist-style list view). */
export function TaskList({ items, onToggle, onAdd, actions, doneLast = true, emptyText, 'aria-label': ariaLabel, className, ...rest }: TaskListProps) {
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
              <Row key={t.id} t={t} onToggle={onToggle} actions={actions} />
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
