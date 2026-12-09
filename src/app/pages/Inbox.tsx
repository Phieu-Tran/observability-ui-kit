import { useEffect, useMemo, useState } from 'react'
import { Avatar, Button, Card, Chip, Form, Input, Label, ListBox, Modal, ScrollShadow, SearchField, Separator, TextArea, TextField, ToggleButton, Tooltip, toast } from '@heroui/react'
import { Archive, ArrowShapeTurnUpLeft, Envelope, PencilToSquare, Star, StarFill, TrashBin } from '@gravity-ui/icons'
import { Result } from '../../composites/result/component'
import { Splitter } from '../../composites/splitter/component'
import { PageHeader } from '../blocks/PageHeader'
import { relative } from '../data/seed'
import { mails as seed, type Mail } from '../data/workspace'
import { AppLayout } from '../layout/AppLayout'

/** Side by side from the md breakpoint, stacked on phones. */
function useWide(query = '(min-width: 768px)') {
  const [wide, setWide] = useState(() => typeof window === 'undefined' || window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setWide(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return wide
}

const FOLDERS = [
  { id: 'inbox', label: 'Inbox' },
  { id: 'starred', label: 'Starred' },
  { id: 'sent', label: 'Sent' },
  { id: 'archive', label: 'Archive' },
] as const

function Compose({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Modal>
      <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-lg">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>New message</Modal.Heading>
            </Modal.Header>
            <Form
              onSubmit={(e) => {
                e.preventDefault()
                toast.success('Message sent')
                onOpenChange(false)
              }}
            >
              <Modal.Body className="flex flex-col gap-3">
                <TextField name="to" type="email" isRequired>
                  <Label>To</Label>
                  <Input placeholder="duc.nguyen@acme.io" />
                </TextField>
                <TextField name="subject" isRequired>
                  <Label>Subject</Label>
                  <Input />
                </TextField>
                <TextField name="body">
                  <Label>Message</Label>
                  <TextArea rows={6} />
                </TextField>
              </Modal.Body>
              <Modal.Footer>
                <Button slot="close" variant="secondary">
                  Discard
                </Button>
                <Button type="submit">Send</Button>
              </Modal.Footer>
            </Form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}

/** Mail app: folders, search, message list with unread/star, reading pane with actions, compose modal. */
export function Inbox() {
  const [list, setList] = useState<Mail[]>(seed)
  const [folder, setFolder] = useState<string>('inbox')
  const [q, setQ] = useState('')
  const [openId, setOpenId] = useState<string | null>(seed[0].id)
  const [composing, setComposing] = useState(false)
  const wide = useWide()
  const [listSize, setListSize] = useState(38)

  const shown = useMemo(() => {
    const s = q.toLowerCase()
    return list.filter((m) => (folder === 'starred' ? m.starred : m.folder === folder) && (!s || m.subject.toLowerCase().includes(s) || m.from.toLowerCase().includes(s)))
  }, [list, folder, q])
  const open = list.find((m) => m.id === openId && shown.includes(m))
  const patch = (id: string, p: Partial<Mail>) => setList((l) => l.map((m) => (m.id === id ? { ...m, ...p } : m)))

  return (
    <AppLayout crumbs={[{ label: 'Workspace' }, { label: 'Inbox' }]}>
      <PageHeader
        pretitle="Workspace"
        title="Inbox"
        description={`${list.filter((m) => m.unread).length} unread`}
        actions={
          <Button onPress={() => setComposing(true)}>
            <PencilToSquare />
            Compose
          </Button>
        }
      />
      <Card className="overflow-hidden p-0">
        <div className="grid min-h-[560px] md:grid-cols-[12rem_1fr]">
          <nav aria-label="Folders" className="border-b border-separator p-3 md:border-e md:border-b-0">
            <ListBox aria-label="Folders" selectionMode="single" disallowEmptySelection selectedKeys={[folder]} onSelectionChange={(k) => setFolder(String([...(k as Set<string>)][0]))}>
              {FOLDERS.map((f) => {
                const n = f.id === 'inbox' ? list.filter((m) => m.folder === 'inbox' && m.unread).length : f.id === 'starred' ? list.filter((m) => m.starred).length : 0
                return (
                  <ListBox.Item key={f.id} id={f.id} textValue={f.label}>
                    <span className="flex-1">{f.label}</span>
                    {n > 0 && (
                      <Chip size="sm" variant="soft">
                        {n}
                      </Chip>
                    )}
                  </ListBox.Item>
                )
              })}
            </ListBox>
          </nav>
          <Splitter
            orientation={wide ? 'horizontal' : 'vertical'}
            size={listSize}
            onSizeChange={setListSize}
            min={wide ? 28 : 30}
            max={wide ? 60 : 70}
            collapsible
            aria-label="Resize message list"
            className={wide ? 'h-[560px]' : 'h-[900px]'}
          >
            <div className="flex h-full min-w-0 flex-col">
              <div className="p-3">
                <SearchField aria-label="Search mail" value={q} onChange={setQ}>
                  <SearchField.Group>
                    <SearchField.SearchIcon />
                    <SearchField.Input placeholder="Search mail" />
                    <SearchField.ClearButton />
                  </SearchField.Group>
                </SearchField>
              </div>
              <Separator />
              <ScrollShadow className="min-h-0 flex-1 overflow-y-auto">
                {shown.length === 0 ? (
                  <p className="p-6 text-center text-sm text-muted">No messages</p>
                ) : (
                  <ListBox
                    aria-label="Messages"
                    selectionMode="single"
                    disallowEmptySelection
                    selectedKeys={openId ? [openId] : []}
                    onSelectionChange={(k) => {
                      const id = [...(k as Set<string>)][0]
                      if (!id) return
                      setOpenId(id)
                      patch(id, { unread: false })
                    }}
                    className="p-2"
                  >
                    {shown.map((m) => (
                      <ListBox.Item key={m.id} id={m.id} textValue={`${m.from}: ${m.subject}`} className="items-start gap-3 rounded-xl px-3 py-3 data-[selected=true]:bg-accent-soft">
                          <Avatar size="sm">
                            <Avatar.Fallback>{m.initials}</Avatar.Fallback>
                          </Avatar>
                          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="flex items-center justify-between gap-2">
                              <span className={`truncate text-sm ${m.unread ? 'font-semibold' : ''}`}>{m.from}</span>
                              <span className="shrink-0 text-xs text-muted">{relative(m.time)}</span>
                            </span>
                            <span className={`truncate text-sm ${m.unread ? 'font-medium' : ''}`}>{m.subject}</span>
                            <span className="truncate text-xs text-muted">{m.preview}</span>
                          </span>
                          {m.unread && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-accent" aria-label="Unread" />}
                      </ListBox.Item>
                    ))}
                  </ListBox>
                )}
              </ScrollShadow>
            </div>
            <article className="flex h-full min-w-0 flex-col" aria-label="Message">
              {open ? (
                <>
                  <div className="flex flex-wrap items-center gap-1 border-b border-separator p-3">
                    <Tooltip delay={300}>
                      <Button isIconOnly size="sm" variant="ghost" aria-label="Reply" onPress={() => setComposing(true)}>
                        <ArrowShapeTurnUpLeft />
                      </Button>
                      <Tooltip.Content>
                        <p>Reply</p>
                      </Tooltip.Content>
                    </Tooltip>
                    <Tooltip delay={300}>
                      <Button isIconOnly size="sm" variant="ghost" aria-label="Archive" onPress={() => patch(open.id, { folder: 'archive' })}>
                        <Archive />
                      </Button>
                      <Tooltip.Content>
                        <p>Archive</p>
                      </Tooltip.Content>
                    </Tooltip>
                    <Tooltip delay={300}>
                      <Button isIconOnly size="sm" variant="ghost" aria-label="Mark unread" onPress={() => patch(open.id, { unread: true })}>
                        <Envelope />
                      </Button>
                      <Tooltip.Content>
                        <p>Mark unread</p>
                      </Tooltip.Content>
                    </Tooltip>
                    <Tooltip delay={300}>
                      <Button isIconOnly size="sm" variant="ghost" aria-label="Delete" onPress={() => setList((l) => l.filter((m) => m.id !== open.id))}>
                        <TrashBin />
                      </Button>
                      <Tooltip.Content>
                        <p>Delete</p>
                      </Tooltip.Content>
                    </Tooltip>
                    <ToggleButton isIconOnly size="sm" variant="ghost" aria-label="Star" isSelected={open.starred} onChange={(v) => patch(open.id, { starred: v })} className="ms-auto">
                      {open.starred ? <StarFill className="text-warning" /> : <Star />}
                    </ToggleButton>
                  </div>
                  <div className="flex flex-col gap-4 p-6">
                    <h2 className="text-xl font-semibold">{open.subject}</h2>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <Avatar.Fallback>{open.initials}</Avatar.Fallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">{open.from}</span>
                        <span className="text-xs text-muted">to me · {relative(open.time)}</span>
                      </div>
                      <div className="ms-auto flex gap-1">
                        {open.labels.map((l) => (
                          <Chip key={l} size="sm" variant="soft" color="accent">
                            {l}
                          </Chip>
                        ))}
                      </div>
                    </div>
                    <p className="text-sm leading-6 whitespace-pre-line">{open.body}</p>
                  </div>
                </>
              ) : (
                <Result status="info" title="No message selected" description="Pick a message from the list." />
              )}
            </article>
          </Splitter>
        </div>
      </Card>
      <Compose isOpen={composing} onOpenChange={setComposing} />
    </AppLayout>
  )
}
