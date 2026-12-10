import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Avatar, Button, Card, Chip, FieldError, Form, Input, Label, ListBox, Modal, Select, TextField, ToggleButton, ToggleButtonGroup, toast } from '@heroui/react'
import { LayoutColumns, ListUl, Plus } from '@gravity-ui/icons'
import { KanbanBoard, moveCard } from '../../blocks/kanban-board/component'
import { TaskList } from '../../blocks/task-list/component'
import { PageHeader } from '../../blocks/page-header/component'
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

/** Tasks as a Kanban board (drag cards or use their menu) or as a grouped list; add tasks from a modal or the list's quick-add. */
export function Tasks() {
  const [list, setList] = useState<Task[]>(seed)
  const [params, setParams] = useSearchParams()
  const view: 'board' | 'list' = params.get('view') === 'list' ? 'list' : 'board'
  const setView = (v: 'board' | 'list') => setParams(v === 'list' ? { view: 'list' } : {}, { replace: true })
  const [adding, setAdding] = useState<TaskStatus | null>(null)
  const [priority, setPriority] = useState<string>('medium')
  const move = (id: string, to: TaskStatus, index?: number) => setList((l) => moveCard(l, (t) => t.id, (t) => t.status, (t, c) => ({ ...t, status: c as TaskStatus }), id, to, index))
  return (
    <AppLayout crumbs={[{ label: 'Workspace' }, { label: 'Tasks' }]}>
      <PageHeader
        pretitle="Workspace"
        title="Tasks"
        description={`${list.filter((t) => t.status !== 'done').length} open${view === 'board' ? ' · drag cards to move or reorder them' : ''}`}
        actions={
          <>
            <ToggleButtonGroup aria-label="View" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[view]} onSelectionChange={(k) => setView([...k][0] as 'board' | 'list')}>
              <ToggleButton id="board">
                <LayoutColumns />
                Board
              </ToggleButton>
              <ToggleButton id="list">
                <ToggleButtonGroup.Separator />
                <ListUl />
                List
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
      ) : (
        <Card>
          <Card.Content>
            <TaskList
              items={COLUMNS.flatMap((c) =>
                list
                  .filter((t) => t.status === c.id)
                  .map((t) => ({
                    id: t.id,
                    title: t.title,
                    done: t.status === 'done',
                    priority: t.priority,
                    due: t.due ? fmtDate(t.due) : undefined,
                    overdue: Boolean(t.due && t.due < NOW),
                    assignee: { name: t.assignee, initials: t.initials },
                    tags: t.tags,
                    group: c.title,
                  })),
              )}
              doneLast={false}
              onToggle={(id, done) => move(id, done ? 'done' : 'todo')}
              onAdd={(title) => setList((l) => [...l, { id: `T-${160 + l.length}`, title, status: 'todo', priority: 'medium', assignee: me.name, initials: me.initials, tags: [] }])}
            />
          </Card.Content>
        </Card>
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
