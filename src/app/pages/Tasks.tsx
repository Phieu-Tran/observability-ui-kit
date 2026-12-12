import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Avatar, Button, Card, Chip, FieldError, Form, Input, Label, ListBox, Modal, Select, TextField, ToggleButton, ToggleButtonGroup, toast } from '@heroui/react'
import { BarsAscendingAlignLeft, LayoutColumns, ListUl, Plus, TrashBin, Xmark } from '@gravity-ui/icons'
import { GanttChart } from '../../composites/gantt-chart/component'
import { CalendarDate, Time } from '@internationalized/date'
import { KanbanBoard, moveCard } from '../../blocks/kanban-board/component'
import { TaskList } from '../../blocks/task-list/component'
import { PageHeader } from '../../blocks/page-header/component'
import { TaskProperties, type TaskPropertyOption } from '../../blocks/task-properties/component'
import { fmtDate, NOW } from '../data/seed'
import { tasks as seed, type Task, type TaskStatus } from '../data/workspace'
import { me, users } from '../data/people'
import { AppLayout } from '../layout/AppLayout'

const COLUMNS: { id: TaskStatus; title: string }[] = [
  { id: 'backlog', title: 'Backlog' },
  { id: 'todo', title: 'To do' },
  { id: 'doing', title: 'In progress' },
  { id: 'review', title: 'Review' },
  { id: 'done', title: 'Done' },
]
const PRIORITY_TONE = { low: 'default', medium: 'accent', high: 'warning', urgent: 'danger' } as const
const STATUS_OPTIONS: TaskPropertyOption[] = COLUMNS.map((c, i) => ({ id: c.id, label: c.title, color: ['var(--muted)', 'var(--muted)', 'var(--accent)', 'var(--warning)', 'var(--success)'][i] }))
const PRIORITY_OPTIONS: TaskPropertyOption[] = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium', color: 'var(--accent)' },
  { id: 'high', label: 'High', color: 'var(--warning)' },
  { id: 'urgent', label: 'Urgent', color: 'var(--danger)' },
]
const PEOPLE = users.slice(0, 20).map((u) => ({ id: u.name, label: u.name, initials: u.initials }))
const LABELS = ['backend', 'frontend', 'infra', 'design'].map((l) => ({ id: l, label: l }))
const TASK_COLORS: TaskPropertyOption[] = [
  { id: 'blue', label: 'Blue', color: 'var(--chart-1)' },
  { id: 'orange', label: 'Orange', color: 'var(--chart-2)' },
  { id: 'teal', label: 'Teal', color: 'var(--chart-3)' },
  { id: 'violet', label: 'Violet', color: 'var(--chart-4)' },
  { id: 'pink', label: 'Pink', color: 'var(--chart-5)' },
  { id: 'red', label: 'Red', color: 'var(--chart-8)' },
]
const toCal = (d?: Date) => (d ? new CalendarDate(d.getFullYear(), d.getMonth() + 1, d.getDate()) : null)
const toTime = (d?: Date) => (d ? new Time(d.getHours(), d.getMinutes()) : null)
const fromCal = (d: CalendarDate | null | undefined, t?: Time | null) => (d ? new Date(d.year, d.month - 1, d.day, t?.hour ?? 18, t?.minute ?? 0) : undefined)

/** The open task beside the list: its title and every property, edited in place. */
function TaskPanel({ task, onChange, onClose }: { task: Task; onChange: (patch: Partial<Task>) => void; onClose: () => void }) {
  return (
    <Card className="self-start lg:sticky lg:top-4">
      <Card.Header className="flex flex-row items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="font-mono text-xs text-muted">{task.id}</span>
          <Card.Title>{task.title}</Card.Title>
        </div>
        <Button isIconOnly size="sm" variant="ghost" aria-label="Close task" onPress={onClose}>
          <Xmark />
        </Button>
      </Card.Header>
      <Card.Content>
        <TaskProperties
          value={{
            status: task.status,
            priority: task.priority,
            assignee: task.assignee,
            due: toCal(task.due),
            dueTime: toTime(task.due),
            labels: task.tags,
            estimate: task.estimate ?? null,
            color: task.color ?? null,
            repeat: task.repeat ?? null,
            planned: task.planned ?? [],
            reminders: task.reminders ?? [],
          }}
          onChange={(p) =>
            onChange({
              ...(p.status && { status: p.status as TaskStatus }),
              ...(p.priority && { priority: p.priority as Task['priority'] }),
              ...('assignee' in p && { assignee: p.assignee ?? '', initials: PEOPLE.find((x) => x.id === p.assignee)?.initials ?? '?' }),
              ...('due' in p && { due: fromCal(p.due, 'dueTime' in p ? p.dueTime : toTime(task.due)) }),
              ...('dueTime' in p && !('due' in p) && { due: fromCal(toCal(task.due), p.dueTime) }),
              ...(p.labels && { tags: p.labels }),
              ...('estimate' in p && { estimate: p.estimate ?? undefined }),
              ...('color' in p && { color: p.color ?? undefined }),
              ...('repeat' in p && { repeat: p.repeat }),
              ...(p.planned && { planned: p.planned }),
              ...(p.reminders && { reminders: p.reminders }),
            })
          }
          withTime
          colors={TASK_COLORS}
          repeats
          planned
          reminders={[0, 15, 60, 1440]}
          statuses={STATUS_OPTIONS}
          priorities={PRIORITY_OPTIONS}
          people={PEOPLE}
          labels={LABELS}
          estimates={[15, 30, 60, 120, 240]}
        />
      </Card.Content>
    </Card>
  )
}

function CardBody({ t }: { t: Task }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-mono text-xs text-muted">{t.id}</span>
        <Chip size="sm" variant="soft" color={PRIORITY_TONE[t.priority]}>
          {t.priority}
        </Chip>
        {t.tags.map((g) => (
          <Chip key={g} size="sm" variant="secondary">
            {g}
          </Chip>
        ))}
      </div>
      <div className="flex items-center justify-between text-xs text-muted">
        <span>{t.due ? `Due ${fmtDate(t.due)}` : 'No due date'}</span>
        <Avatar size="sm" className="size-6" aria-label={t.assignee}>
          <Avatar.Fallback className="text-[10px]">{t.initials}</Avatar.Fallback>
        </Avatar>
      </div>
    </>
  )
}

type View = 'board' | 'list' | 'trash' | 'timeline'

/** Tasks as a Kanban board (drag cards or use their menu) or as a grouped list; add tasks from a modal or the list's quick-add. */
export function Tasks() {
  const [list, setList] = useState<Task[]>(seed)
  const [params, setParams] = useSearchParams()
  const view: View = (['list', 'trash', 'timeline'] as const).find((v) => v === params.get('view')) ?? 'board'
  const setView = (v: View) => setParams(v === 'board' ? {} : { view: v }, { replace: true })
  // The timeline needs a start: tasks have a due date, so a start is kept here (three days before it by default).
  const [spans, setSpans] = useState<Record<string, { start: Date; end: Date }>>({})
  const spanOf = (t: Task, i: number) => {
    if (spans[t.id]) return spans[t.id]
    const end = t.due ?? new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() + 3 + i)
    return { start: new Date(end.getFullYear(), end.getMonth(), end.getDate() - 2 - (i % 4)), end }
  }
  const [trash, setTrash] = useState<Task[]>([])
  // Undo runs later from a toast or Ctrl + Z, so it reads the latest trash, not the one of the render that deleted.
  const trashNow = useRef(trash)
  useEffect(() => {
    trashNow.current = trash
  })
  // Deleting a task takes its subtasks along; restoring brings them back (Todoist).
  const remove = (id: string) => {
    const gone = list.filter((t) => t.id === id || t.parentId === id)
    setList((l) => l.filter((t) => !gone.some((g) => g.id === t.id)))
    setTrash((l) => [...l, ...gone.filter((g) => !l.some((x) => x.id === g.id))])
    if (openId && gone.some((g) => g.id === openId)) setOpen(null)
  }
  const restore = (id: string) => {
    const back = trashNow.current.filter((t) => t.id === id || t.parentId === id)
    setTrash((tr) => tr.filter((t) => !back.some((b) => b.id === t.id)))
    setList((l) => [...l, ...back.filter((b) => !l.some((x) => x.id === b.id))])
  }
  const rowOf = (t: Task, group?: string) => ({
    id: t.id,
    title: t.title,
    done: t.status === 'done',
    priority: t.priority,
    due: t.due ? fmtDate(t.due) : undefined,
    dueAt: t.due,
    overdue: Boolean(t.due && t.due < NOW),
    assignee: { name: t.assignee, initials: t.initials },
    tags: t.tags,
    duration: t.estimate,
    color: TASK_COLORS.find((c) => c.id === t.color)?.color,
    parentId: t.parentId,
    group,
  })
  const [adding, setAdding] = useState<TaskStatus | null>(null)
  const [priority, setPriority] = useState<string>('medium')
  const before = useRef(new Map<string, TaskStatus>())
  const openId = params.get('task')
  const open = list.find((t) => t.id === openId)
  const setOpen = (id: string | null) => setParams(id ? { view: 'list', task: id } : { view: 'list' }, { replace: true })
  const move = (id: string, to: TaskStatus, index?: number) =>
    setList((l) =>
      moveCard(
        l,
        (t) => t.id,
        (t) => t.status,
        (t, c) => ({ ...t, status: c as TaskStatus }),
        id,
        to,
        index,
      ),
    )
  return (
    <AppLayout crumbs={[{ label: 'Workspace' }, { label: 'Tasks' }]}>
      <PageHeader
        pretitle="Workspace"
        title="Tasks"
        description={`${list.filter((t) => t.status !== 'done').length} open${view === 'board' ? ' · drag cards to move or reorder them' : view === 'list' ? ' · open a task to edit it, pick several to act on them, press ? for shortcuts' : view === 'timeline' ? ' · drag a bar to reschedule it, or its end to change the due date' : ' · deleted tasks, restore them here'}`}
        actions={
          <>
            <ToggleButtonGroup aria-label="View" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[view]} onSelectionChange={(k) => setView([...k][0] as View)}>
              <ToggleButton id="board">
                <LayoutColumns />
                Board
              </ToggleButton>
              <ToggleButton id="list">
                <ToggleButtonGroup.Separator />
                <ListUl />
                List
              </ToggleButton>
              <ToggleButton id="timeline">
                <ToggleButtonGroup.Separator />
                <BarsAscendingAlignLeft />
                Timeline
              </ToggleButton>
              <ToggleButton id="trash">
                <ToggleButtonGroup.Separator />
                <TrashBin />
                Trash{trash.length > 0 ? ` (${trash.length})` : ''}
              </ToggleButton>
            </ToggleButtonGroup>
            <Button onPress={() => setAdding('todo')}>
              <Plus />
              New task
            </Button>
          </>
        }
      />
      {view === 'board' ? (
        <KanbanBoard
          columns={COLUMNS}
          items={list}
          getId={(t) => t.id}
          getColumn={(t) => t.status}
          getTitle={(t) => t.title}
          renderCard={(t) => <CardBody t={t} />}
          onMove={(id, to, index) => move(id, to as TaskStatus, index)}
          onAdd={(col) => setAdding(col as TaskStatus)}
        />
      ) : view === 'timeline' ? (
        <Card>
          <Card.Content>
            <GanttChart
              aria-label="Task timeline"
              today={NOW}
              tasks={COLUMNS.flatMap((col) =>
                list
                  .filter((t) => t.status === col.id && !t.parentId)
                  .map((t, i) => {
                    const s = spanOf(t, i)
                    return { id: t.id, name: t.title, start: s.start, end: s.end, group: col.title, progress: t.status === 'done' ? 100 : t.status === 'review' ? 80 : t.status === 'doing' ? 45 : 0, meta: t.initials, slot: COLUMNS.indexOf(col) }
                  }),
              )}
              onTaskChange={(id, start, end) => {
                setSpans((m) => ({ ...m, [id]: { start, end } }))
                setList((l) => l.map((t) => (t.id === id ? { ...t, due: end } : t)))
              }}
              onTaskPress={(t) => setOpen(t.id)}
            />
          </Card.Content>
        </Card>
      ) : view === 'trash' ? (
        <Card>
          <Card.Content>
            <TaskList aria-label="Trash" items={trash.map((t) => rowOf(t))} deleted selectable onToggle={() => {}} onRestore={restore} emptyText="The trash is empty. Deleted tasks wait here until you restore them." />
          </Card.Content>
        </Card>
      ) : (
        <div className={`grid items-start gap-4 ${open ? 'lg:grid-cols-[minmax(0,1fr)_22rem]' : ''}`}>
          <Card>
            <Card.Content>
              <TaskList
                onOpen={setOpen}
                undoable
                selectable
                shortcuts
                countdown
                selectedId={openId}
                items={COLUMNS.flatMap((c) => list.filter((t) => t.status === c.id).map((t) => rowOf(t, c.title)))}
                doneLast={false}
                onToggle={(id, done) => {
                  // Undo puts the task back in the column it came from, not always "To do".
                  if (done) before.current.set(id, list.find((t) => t.id === id)?.status ?? 'todo')
                  move(id, done ? 'done' : (before.current.get(id) ?? 'todo'))
                }}
                onDelete={remove}
                onRestore={restore}
                onMakeSubtask={(id, parentId) => setList((l) => l.map((t) => (t.id === id ? { ...t, parentId: parentId ?? undefined } : t)))}
                bulkActions={(ids, clear) => (
                  <Button
                    size="sm"
                    variant="secondary"
                    onPress={() => {
                      setList((l) => l.map((t) => (ids.includes(t.id) ? { ...t, priority: 'urgent' } : t)))
                      toast(`Marked ${ids.length} as urgent`)
                      clear()
                    }}
                  >
                    Mark urgent
                  </Button>
                )}
                onAdd={(title) => setList((l) => [...l, { id: `T-${160 + l.length}`, title, status: 'todo', priority: 'medium', assignee: me.name, initials: me.initials, tags: [] }])}
              />
            </Card.Content>
          </Card>
          {open && <TaskPanel task={open} onChange={(p) => setList((l) => l.map((t) => (t.id === open.id ? { ...t, ...p } : t)))} onClose={() => setOpen(null)} />}
        </div>
      )}

      <Modal>
        <Modal.Backdrop isOpen={adding !== null} onOpenChange={(o) => !o && setAdding(null)}>
          <Modal.Container>
            <Modal.Dialog className="sm:max-w-md">
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading>New task</Modal.Heading>
              </Modal.Header>
              <Form
                onSubmit={(e) => {
                  e.preventDefault()
                  const title = String(new FormData(e.currentTarget).get('title'))
                  setList((l) => [...l, { id: `T-${160 + l.length}`, title, status: adding ?? 'todo', priority: priority as Task['priority'], assignee: me.name, initials: me.initials, tags: [] }])
                  toast.success('Task created')
                  setAdding(null)
                }}
              >
                <Modal.Body className="flex flex-col gap-4">
                  <TextField name="title" isRequired>
                    <Label>Title</Label>
                    <Input placeholder="Rotate staging certificates" />
                    <FieldError />
                  </TextField>
                  <Select value={priority} onChange={(k) => k && setPriority(String(k))}>
                    <Label>Priority</Label>
                    <Select.Trigger>
                      <Select.Value />
                      <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                      <ListBox>
                        {['low', 'medium', 'high', 'urgent'].map((p) => (
                          <ListBox.Item key={p} id={p} textValue={p}>
                            {p}
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        ))}
                      </ListBox>
                    </Select.Popover>
                  </Select>
                  <p className="text-xs text-muted">
                    Column: {COLUMNS.find((c) => c.id === adding)?.title} · Assignee: {me.name} · {users.length} people can be assigned later
                  </p>
                </Modal.Body>
                <Modal.Footer>
                  <Button slot="close" variant="secondary">
                    Cancel
                  </Button>
                  <Button type="submit">Create</Button>
                </Modal.Footer>
              </Form>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </AppLayout>
  )
}
