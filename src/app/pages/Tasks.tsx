import { useState, type DragEvent } from 'react'
import { Avatar, Button, Card, Chip, Dropdown, FieldError, Form, Input, Label, ListBox, Modal, Select, TextField, toast } from '@heroui/react'
import { EllipsisVertical, Plus } from '@gravity-ui/icons'
import { PageHeader } from '../blocks/PageHeader'
import { fmtDate } from '../data/seed'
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

function TaskCard({ t, onMove }: { t: Task; onMove: (id: string, to: TaskStatus) => void }) {
  return (
    <Card
      variant="secondary"
      draggable
      onDragStart={(e: DragEvent) => e.dataTransfer.setData('text/task', t.id)}
      className="cursor-grab active:cursor-grabbing"
      aria-label={`${t.id}: ${t.title}`}
    >
      <Card.Content className="flex flex-col gap-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <span className="text-sm font-medium">{t.title}</span>
          <Dropdown>
            <Button isIconOnly size="sm" variant="ghost" aria-label={`Move ${t.id}`} className="-me-1 -mt-1 shrink-0">
              <EllipsisVertical />
            </Button>
            <Dropdown.Popover>
              <Dropdown.Menu aria-label="Move to" onAction={(k) => onMove(t.id, k as TaskStatus)} disabledKeys={[t.status]}>
                {COLUMNS.map((c) => (
                  <Dropdown.Item key={c.id} id={c.id} textValue={c.title}>
                    <Label>Move to {c.title}</Label>
                  </Dropdown.Item>
                ))}
              </Dropdown.Menu>
            </Dropdown.Popover>
          </Dropdown>
        </div>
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
      </Card.Content>
    </Card>
  )
}

/** Kanban board: drag cards between columns (or use the menu), add tasks from a modal. */
export function Tasks() {
  const [list, setList] = useState<Task[]>(seed)
  const [over, setOver] = useState<TaskStatus | null>(null)
  const [adding, setAdding] = useState<TaskStatus | null>(null)
  const [priority, setPriority] = useState<string>('medium')
  const move = (id: string, to: TaskStatus) => setList((l) => l.map((t) => (t.id === id ? { ...t, status: to } : t)))
  return (
    <AppLayout crumbs={[{ label: 'Workspace' }, { label: 'Tasks' }]}>
      <PageHeader
        pretitle="Workspace"
        title="Tasks"
        description={`${list.filter((t) => t.status !== 'done').length} open · drag cards between columns`}
        actions={
          <Button onPress={() => setAdding('todo')}>
            <Plus />
            New task
          </Button>
        }
      />
      <div className="grid auto-cols-[minmax(16rem,1fr)] grid-flow-col gap-4 overflow-x-auto pb-2">
        {COLUMNS.map((c) => {
          const items = list.filter((t) => t.status === c.id)
          return (
            <section
              key={c.id}
              aria-label={c.title}
              onDragOver={(e) => {
                e.preventDefault()
                setOver(c.id)
              }}
              onDragLeave={() => setOver(null)}
              onDrop={(e) => {
                const id = e.dataTransfer.getData('text/task')
                if (id) move(id, c.id)
                setOver(null)
              }}
              className={`flex min-h-96 flex-col gap-3 rounded-2xl p-3 transition-colors ${over === c.id ? 'bg-accent-soft' : 'bg-surface'}`}
            >
              <header className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">
                  {c.title} <span className="text-muted">{items.length}</span>
                </h2>
                <Button isIconOnly size="sm" variant="ghost" aria-label={`Add task to ${c.title}`} onPress={() => setAdding(c.id)}>
                  <Plus />
                </Button>
              </header>
              {items.map((t) => (
                <TaskCard key={t.id} t={t} onMove={move} />
              ))}
            </section>
          )
        })}
      </div>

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
