'use client'

import { useRef, useState, type DragEvent, type KeyboardEvent, type ReactNode } from 'react'
import { Button, Form, Input, Modal, TextField } from '@heroui/react'
import { CircleCheck, Keyboard, TrashBin, Xmark } from '@gravity-ui/icons'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'
import { TASK_ROW_DRAG_TYPE, TaskRow, undoToast, type TaskPickModifiers, type TaskPriority, type TaskRowTask } from '../task-row/component'
import { TaskShortcuts } from './shortcuts'

export type { TaskPriority }
export { TaskShortcuts, TASK_SHORTCUTS } from './shortcuts'

export interface TaskListItem extends TaskRowTask {
  /** Group heading: "Overdue", "This week", a project name. */
  group?: string
  /** The parent task: the row shows indented right under it (one level). */
  parentId?: string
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
  /** Toast with Undo after checking off or deleting tasks, and Ctrl / ⌘ + Z (needs HeroUI `<Toast.Provider />`). */
  undoable?: boolean
  /** Rows can be dragged onto TimeGrid or EventCalendar. */
  draggable?: boolean
  /** Done tasks move to the end of their group. */
  doneLast?: boolean
  /** Turns on bulk selection: a Select checkbox per row, Shift-click for a range, and a bar of bulk actions. */
  selectable?: boolean
  /** Picked rows (controlled); leave out to let the list keep them. */
  bulkSelectedIds?: string[]
  onBulkSelectionChange?: (ids: string[]) => void
  /** More buttons in the bulk bar; `clear` empties the selection. */
  bulkActions?: (ids: string[], clear: () => void) => ReactNode
  /** Delete button on each row and in the bulk bar, and the Delete key. */
  onDelete?: (id: string) => void
  /** Puts deleted tasks back: Undo of the delete toast, and the Restore button in a trash list (`deleted`). */
  onRestore?: (id: string) => void
  /** The list is a trash: every row has Restore instead of a checkbox. */
  deleted?: boolean
  /** Drag a row onto another to nest it (and onto the "Top level" strip to un-nest it); Alt + → / ← from the keyboard. */
  onMakeSubtask?: (id: string, parentId: string | null) => void
  /** Live countdown to each task's `dueAt`. */
  countdown?: boolean
  /** Keyboard shortcuts: J / K to move, X to pick, E to complete, Delete, Enter to open, ? for the list of keys. */
  shortcuts?: boolean
  emptyText?: ReactNode
  'aria-label'?: string
  className?: string
}

const isTyping = (el: EventTarget | null) => el instanceof HTMLElement && (el.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]') != null)

/**
 * A list of tasks (TaskRow), grouped, with subtasks under their parent, a quick-add field, bulk selection with a bar of
 * actions, delete with undo, a trash mode, drag-to-nest, live countdowns and keyboard shortcuts (Tailwind Plus stacked
 * lists, Todoist list view).
 */
export function TaskList({
  items,
  onToggle,
  onAdd,
  actions,
  onOpen,
  selectedId,
  draggable,
  undoable,
  doneLast = true,
  selectable,
  bulkSelectedIds,
  onBulkSelectionChange,
  bulkActions,
  onDelete,
  onRestore,
  deleted,
  onMakeSubtask,
  countdown,
  shortcuts,
  emptyText,
  'aria-label': ariaLabel,
  className,
  ...rest
}: TaskListProps) {
  const { t: say, number } = useKitI18n()
  const [draft, setDraft] = useState('')
  const [ownPicked, setOwnPicked] = useState<string[]>([])
  const [active, setActive] = useState<string | null>(null)
  const [help, setHelp] = useState(false)
  const [nesting, setNesting] = useState(false)
  const anchor = useRef<string | null>(null)
  const undoStack = useRef<(() => void)[]>([])
  const root = useRef<HTMLElement>(null)

  // Groups, then each group as parents followed by their subtasks.
  const byId = new Map(items.map((t) => [t.id, t]))
  const children = new Map<string, TaskListItem[]>()
  for (const t of items) if (t.parentId && byId.has(t.parentId)) children.set(t.parentId, [...(children.get(t.parentId) ?? []), t])
  const groups: { name?: string; items: TaskListItem[] }[] = []
  for (const t of items) {
    if (t.parentId && byId.has(t.parentId)) continue
    const g = groups.find((x) => x.name === t.group)
    if (g) g.items.push(t)
    else groups.push({ name: t.group, items: [t] })
  }
  const order = (l: TaskListItem[]) => (doneLast ? [...l].sort((a, b) => Number(Boolean(a.done)) - Number(Boolean(b.done))) : l)
  const rows = groups.map((g) => ({ name: g.name, items: order(g.items).flatMap((p) => [{ t: p, depth: 0 as const }, ...order(children.get(p.id) ?? []).map((c) => ({ t: c, depth: 1 as const }))]) }))
  const flat = rows.flatMap((g) => g.items.map((r) => r.t))
  const ids = flat.map((t) => t.id)

  const picked = (bulkSelectedIds ?? ownPicked).filter((id) => byId.has(id))
  const pickedSet = new Set(picked)
  const setPicked = (next: string[]) => {
    if (!bulkSelectedIds) setOwnPicked(next)
    onBulkSelectionChange?.(next)
  }
  const clear = () => setPicked([])
  const bulkOn = Boolean(selectable || bulkSelectedIds || onBulkSelectionChange)


  const remember = (undo: () => void, message: string) => {
    undoStack.current.push(undo)
    if (undoStack.current.length > 20) undoStack.current.shift()
    if (undoable)
      undoToast(message, say('task.undo'), () => {
        undoStack.current = undoStack.current.filter((u) => u !== undo)
        undo()
      })
  }
  const toggle = (id: string, done: boolean) => {
    onToggle(id, done)
    if (done) remember(() => onToggle(id, false), say('task.completed', { title: byId.get(id)?.title ?? id }))
  }
  const completeMany = (list: string[]) => {
    const open = list.filter((id) => !byId.get(id)?.done)
    if (open.length === 0) return
    open.forEach((id) => onToggle(id, true))
    remember(() => open.forEach((id) => onToggle(id, false)), open.length === 1 ? say('task.completed', { title: byId.get(open[0])?.title ?? '' }) : say('task.completedMany', { count: number(open.length) }))
  }
  const deleteMany = (list: string[]) => {
    if (!onDelete || list.length === 0) return
    list.forEach((id) => onDelete(id))
    if (onRestore) remember(() => list.forEach((id) => onRestore(id)), list.length === 1 ? say('task.deleted', { title: byId.get(list[0])?.title ?? '' }) : say('task.deletedMany', { count: number(list.length) }))
    setPicked(picked.filter((id) => !list.includes(id)))
  }
  const undo = () => undoStack.current.pop()?.()

  const pick = (id: string, on: boolean, mods: TaskPickModifiers) => {
    if (mods.shiftKey && anchor.current && ids.includes(anchor.current)) {
      const [a, b] = [ids.indexOf(anchor.current), ids.indexOf(id)].sort((x, y) => x - y)
      setPicked([...new Set([...picked, ...ids.slice(a, b + 1)])])
    } else setPicked(on ? [...picked, id] : picked.filter((x) => x !== id))
    anchor.current = id
  }

  const focusRow = (id: string | undefined) => {
    if (!id) return
    setActive(id)
    root.current?.querySelector<HTMLElement>(`[data-task-id="${CSS.escape(id)}"]`)?.focus()
  }
  const indent = (id: string, out: boolean) => {
    const t = byId.get(id)
    if (!t || !onMakeSubtask) return
    if (out) {
      if (t.parentId) onMakeSubtask(id, null)
      return
    }
    if (t.parentId || children.has(id)) return
    // The nearest top-level task above becomes the parent.
    const above = flat.slice(0, flat.indexOf(t)).reverse().find((x) => !x.parentId || !byId.has(x.parentId))
    if (above) onMakeSubtask(id, above.id)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (!shortcuts || e.defaultPrevented) return
    const mod = e.metaKey || e.ctrlKey
    const k = e.key
    if (mod && k.toLowerCase() === 'z' && !isTyping(e.target)) {
      e.preventDefault()
      undo()
      return
    }
    if (isTyping(e.target)) return
    const cur = active && ids.includes(active) ? active : null
    const onRow = e.target instanceof HTMLElement && e.target.dataset.taskId != null
    const step = (d: 1 | -1) => ids[Math.min(ids.length - 1, Math.max(0, (cur ? ids.indexOf(cur) : d === 1 ? -1 : ids.length) + d))]
    const handled = () => e.preventDefault()
    if (k === 'Escape' && picked.length) return (handled(), clear())
    if (mod && k.toLowerCase() === 'a' && bulkOn) return (handled(), setPicked(ids))
    if (mod || (e.altKey && k !== 'ArrowRight' && k !== 'ArrowLeft')) return
    if (k === '?') return (handled(), setHelp(true))
    if ((k === 'j' || k === 'J' || k === 'ArrowDown') && !e.altKey) {
      handled()
      const next = step(1)
      if (e.shiftKey && bulkOn && next) setPicked([...new Set([...picked, ...(cur ? [cur] : []), next])])
      return focusRow(next)
    }
    if ((k === 'k' || k === 'K' || k === 'ArrowUp') && !e.altKey) {
      handled()
      const prev = step(-1)
      if (e.shiftKey && bulkOn && prev) setPicked([...new Set([...picked, ...(cur ? [cur] : []), prev])])
      return focusRow(prev)
    }
    if (k === 'Home') return (handled(), focusRow(ids[0]))
    if (k === 'End') return (handled(), focusRow(ids[ids.length - 1]))
    if (!cur) return
    if ((k === 'x' || (k === ' ' && onRow)) && bulkOn) return (handled(), pick(cur, !pickedSet.has(cur), { shiftKey: false, metaKey: false }))
    if ((k === 'Enter' && onRow) || k === 'o') return onOpen ? (handled(), onOpen(cur)) : undefined
    if (k === 'e' && !deleted) return (handled(), picked.length ? completeMany(picked) : toggle(cur, !byId.get(cur)?.done))
    if ((k === 'Delete' || k === 'Backspace') && onDelete && !deleted) {
      handled()
      const next = ids[ids.indexOf(cur) + 1] ?? ids[ids.indexOf(cur) - 1]
      deleteMany(picked.length ? picked : [cur])
      return focusRow(next)
    }
    if (e.altKey && (k === 'ArrowRight' || k === 'ArrowLeft') && onMakeSubtask) return (handled(), indent(cur, k === 'ArrowLeft'))
  }

  const tabStop = active && ids.includes(active) ? active : ids[0]
  const open = items.filter((t) => !t.done).length
  const subtaskDragging = (e: DragEvent) => Array.from(e.dataTransfer.types).includes(TASK_ROW_DRAG_TYPE)

  return (
    <section
      {...rest}
      ref={root}
      onKeyDown={onKeyDown}
      onDragStart={onMakeSubtask ? (e) => byId.get((e.target as HTMLElement).dataset?.taskId ?? '')?.parentId && setNesting(true) : undefined}
      onDragEnd={onMakeSubtask ? () => setNesting(false) : undefined}
      aria-label={ariaLabel ?? say('task.list')}
      className={['flex w-full flex-col gap-4', className].filter(Boolean).join(' ')}
    >
      {bulkOn && picked.length > 0 && (
        <div role="group" aria-label={say('task.bulkBar')} className="sticky top-0 z-10 flex flex-wrap items-center gap-2 rounded-xl border border-separator bg-surface px-3 py-2 shadow-sm">
          <span className="me-auto text-sm font-medium tabular-nums" aria-live="polite">
            {say('table.selected', { count: number(picked.length) })}
          </span>
          {!deleted && (
            <Button size="sm" variant="secondary" onPress={() => completeMany(picked)} isDisabled={picked.every((id) => byId.get(id)?.done)}>
              <CircleCheck />
              {say('task.complete')}
            </Button>
          )}
          {onDelete && !deleted && (
            <Button size="sm" variant="danger-soft" onPress={() => deleteMany(picked)}>
              <TrashBin />
              {say('task.deleteShort')}
            </Button>
          )}
          {deleted && onRestore && (
            <Button
              size="sm"
              variant="secondary"
              onPress={() => {
                picked.forEach((id) => onRestore(id))
                clear()
              }}
            >
              {say('task.restoreShort')}
            </Button>
          )}
          {bulkActions?.(picked, clear)}
          {picked.length < ids.length && (
            <Button size="sm" variant="ghost" onPress={() => setPicked(ids)}>
              {say('task.selectAll')}
            </Button>
          )}
          <Button size="sm" variant="ghost" isIconOnly aria-label={say('task.clearSelection')} onPress={clear}>
            <Xmark />
          </Button>
        </div>
      )}
      {items.length === 0 && <p className="text-sm text-muted">{emptyText ?? say('task.empty')}</p>}
      {nesting && (
        <div
          onDragOver={(e) => subtaskDragging(e) && e.preventDefault()}
          onDrop={(e) => {
            const id = e.dataTransfer.getData(TASK_ROW_DRAG_TYPE)
            setNesting(false)
            if (id) onMakeSubtask?.(id, null)
          }}
          className="rounded-lg border border-dashed border-accent px-3 py-2 text-center text-sm text-accent"
        >
          {say('task.dropTopLevel')}
        </div>
      )}
      {rows.map((g, gi) => (
        <div key={(g.name ?? '') + gi} className="flex flex-col">
          {g.name && (
            <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted uppercase">
              {g.name}
              <span className="tabular-nums">{g.items.filter((r) => !r.t.done).length}</span>
            </h3>
          )}
          <ul aria-label={g.name}>
            {g.items.map(({ t, depth }) => (
              <TaskRow
                key={t.id}
                task={t}
                depth={depth}
                tabIndex={shortcuts ? (tabStop === t.id ? 0 : -1) : undefined}
                onFocus={shortcuts ? (e) => e.target === e.currentTarget && setActive(t.id) : undefined}
                onToggle={toggle}
                onOpen={onOpen}
                selected={selectedId === t.id}
                draggable={draggable}
                actions={actions?.(t)}
                onBulkSelect={bulkOn ? pick : undefined}
                bulkSelected={pickedSet.has(t.id)}
                bulkMode={picked.length > 0}
                onDelete={onDelete ? (id) => deleteMany([id]) : undefined}
                onRestore={onRestore}
                deleted={deleted}
                onMakeSubtask={onMakeSubtask && !deleted ? (id, parent) => (parent && (children.has(id) || id === parent) ? undefined : onMakeSubtask(id, parent)) : undefined}
                countdown={countdown}
              />
            ))}
          </ul>
        </div>
      ))}
      {onAdd && !deleted && (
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
      {shortcuts && (
        <div className="flex justify-end">
          <Button size="sm" variant="ghost" onPress={() => setHelp(true)}>
            <Keyboard />
            {say('shortcut.title')}
          </Button>
        </div>
      )}
      {shortcuts && (
        <Modal>
          <Modal.Backdrop isOpen={help} onOpenChange={setHelp}>
            <Modal.Container>
              <Modal.Dialog className="sm:max-w-md">
                <Modal.CloseTrigger />
                <Modal.Header>
                  <Modal.Heading>{say('shortcut.title')}</Modal.Heading>
                </Modal.Header>
                <Modal.Body>
                  <TaskShortcuts />
                </Modal.Body>
              </Modal.Dialog>
            </Modal.Container>
          </Modal.Backdrop>
        </Modal>
      )}
      <p className="sr-only" aria-live="polite">
        {say('task.openCount', { count: number(open) })}
      </p>
    </section>
  )
}
