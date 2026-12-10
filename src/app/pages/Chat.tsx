import { useEffect, useRef, useState } from 'react'
import { Avatar, Badge, Button, Card, Form, ListBox, ScrollShadow } from '@heroui/react'
import { PaperPlane } from '@gravity-ui/icons'
import { ChatDivider, ChatMessage, ChatTyping, type Reaction } from '../../composites/chat-message/component'
import { Mentions, renderMentions, type MentionOption } from '../../composites/mentions/component'
import { StatusDot } from '../../composites/status-dot/component'
import { PageHeader } from '../../blocks/page-header/component'
import { NOW, relative } from '../data/seed'
import { chats as seed } from '../data/workspace'
import { me, users } from '../data/people'
import { AppLayout } from '../layout/AppLayout'

const PEOPLE: MentionOption[] = users.slice(0, 16).map((u) => ({
  id: u.id,
  label: u.name,
  description: `${u.title} · ${u.team}`,
  avatar: (
    <Avatar size="sm" className="size-7" aria-hidden>
      <Avatar.Fallback className="text-[10px]">{u.initials}</Avatar.Fallback>
    </Avatar>
  ),
}))

/** Team chat: conversation list with presence, message thread, composer with @mentions (Enter to send). */
export function Chat() {
  const [threads, setThreads] = useState(seed)
  const [active, setActive] = useState(seed[0].id)
  const [draft, setDraft] = useState('')
  const [reactions, setReactions] = useState<Record<string, Reaction[]>>({ [`${seed[0].id}:3`]: [{ emoji: '👀', count: 1 }, { emoji: '🙏', count: 2, mine: true }] })
  const react = (key: string, emoji: string) =>
    setReactions((all) => {
      const rs = all[key] ?? []
      const r = rs.find((x) => x.emoji === emoji)
      const next = !r
        ? [...rs, { emoji, count: 1, mine: true }]
        : rs.map((x) => (x.emoji === emoji ? { ...x, mine: !x.mine, count: x.count + (x.mine ? -1 : 1) } : x)).filter((x) => x.count > 0)
      return { ...all, [key]: next }
    })
  const end = useRef<HTMLDivElement>(null)
  const t = threads.find((x) => x.id === active)!
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' })
  }, [active, t.messages.length])

  const send = () => {
    const text = draft.trim()
    if (!text) return
    setThreads((l) => l.map((x) => (x.id === active ? { ...x, messages: [...x.messages, { id: String(x.messages.length + 1), mine: true, text, time: new Date(NOW.getTime() + x.messages.length * 1000) }] } : x)))
    setDraft('')
  }

  return (
    <AppLayout crumbs={[{ label: 'Workspace' }, { label: 'Chat' }]}>
      <PageHeader pretitle="Workspace" title="Chat" />
      <Card className="overflow-hidden p-0">
        <div className="grid h-[600px] md:grid-cols-[18rem_1fr]">
          <ListBox
            aria-label="Conversations"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={[active]}
            onSelectionChange={(k) => {
              const id = [...(k as Set<string>)][0]
              if (id) setActive(id)
            }}
            className="hidden flex-col overflow-y-auto border-e border-separator p-2 md:flex"
          >
            {threads.map((c) => {
              const last = c.messages[c.messages.length - 1]
              return (
                <ListBox.Item key={c.id} id={c.id} textValue={c.name} className="gap-3 rounded-xl px-3 py-3 data-[selected=true]:bg-accent-soft">
                    <Badge.Anchor>
                      <Avatar size="sm">
                        <Avatar.Fallback>{c.initials}</Avatar.Fallback>
                      </Avatar>
                      {c.online && <Badge color="success" placement="bottom-right" size="sm" />}
                    </Badge.Anchor>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="flex justify-between gap-2 text-sm font-medium">
                        {c.name}
                        <span className="text-xs font-normal text-muted">{relative(last.time)}</span>
                      </span>
                      <span className="truncate text-xs text-muted">{last.text}</span>
                    </span>
                </ListBox.Item>
              )
            })}
          </ListBox>
          <section className="flex min-h-0 flex-col" aria-label={`Conversation with ${t.name}`}>
            <header className="flex items-center gap-3 border-b border-separator px-4 py-3">
              <Avatar size="sm">
                <Avatar.Fallback>{t.initials}</Avatar.Fallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="text-sm font-medium">{t.name}</span>
                <StatusDot status={t.online ? 'online' : 'offline'} size="sm" />
              </div>
            </header>
            <ScrollShadow className="flex-1 overflow-y-auto p-4">
              <ol className="flex flex-col gap-3" aria-live="polite" aria-label={`Messages with ${t.name}`}>
                <ChatDivider>Today</ChatDivider>
                {t.messages.map((m, i) => {
                  const prev = t.messages[i - 1]
                  const lastMine = [...t.messages].reverse().find((x) => x.mine)
                  const key = `${t.id}:${m.id}`
                  return (
                    <ChatMessage
                      key={m.id}
                      author={m.mine ? me : { name: t.name, initials: t.initials }}
                      mine={m.mine}
                      time={m.time}
                      grouped={Boolean(prev && prev.mine === m.mine)}
                      status={m.mine ? (m === lastMine ? (t.online ? 'delivered' : 'sent') : 'read') : undefined}
                      reactions={reactions[key] ?? []}
                      onReact={(e) => react(key, e)}
                    >
                      {renderMentions(m.text, PEOPLE, m.mine ? { className: 'font-semibold underline decoration-1 underline-offset-2' } : {})}
                    </ChatMessage>
                  )
                })}
                {t.online && !t.messages[t.messages.length - 1]?.mine && (
                  <li>
                    <ChatTyping name={t.name.split(' ')[0]} />
                  </li>
                )}
              </ol>
              <div ref={end} />
            </ScrollShadow>
            <Form
              className="flex items-end gap-2 border-t border-separator p-3"
              onSubmit={(e) => {
                e.preventDefault()
                send()
              }}
            >
              <Mentions
                aria-label="Message"
                options={PEOPLE}
                value={draft}
                onChange={setDraft}
                rows={1}
                placement="top"
                placeholder={`Message ${t.name}…  (@ to mention, Enter to send, Shift+Enter for a new line)`}
                className="flex-1"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    send()
                  }
                }}
              />
              <Button type="submit" isIconOnly aria-label="Send" isDisabled={!draft.trim()}>
                <PaperPlane />
              </Button>
            </Form>
          </section>
        </div>
      </Card>
    </AppLayout>
  )
}
