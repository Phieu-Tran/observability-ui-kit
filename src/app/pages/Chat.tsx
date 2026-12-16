import { useState } from 'react'
import { Avatar, Card } from '@heroui/react'
import type { Reaction } from '../../composites/chat-message/component'
import { ChatThread, ConversationList } from '../../blocks/chat-thread/component'
import { renderMentions, type MentionOption } from '../../composites/mentions/component'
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
  const t = threads.find((x) => x.id === active)!
  const lastMine = [...t.messages].reverse().find((x) => x.mine)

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
          <ConversationList
            className="hidden border-e border-separator md:flex"
            activeId={active}
            onSelect={setActive}
            items={threads.map((c) => {
              const last = c.messages[c.messages.length - 1]
              return { id: c.id, name: c.name, initials: c.initials, online: c.online, preview: last.text, time: relative(last.time) }
            })}
          />
          <ChatThread
            title={t.name}
            initials={t.initials}
            online={t.online}
            me={me}
            messages={t.messages.map((m) => ({
              id: m.id,
              mine: m.mine,
              time: m.time,
              status: m.mine ? (m === lastMine ? (t.online ? 'delivered' : 'sent') : 'read') : undefined,
              body: renderMentions(m.text, PEOPLE, m.mine ? { className: 'font-semibold underline decoration-1 underline-offset-2' } : {}),
            }))}
            reactions={Object.fromEntries(t.messages.map((m) => [m.id, reactions[`${t.id}:${m.id}`] ?? []]))}
            onReact={(id, e) => react(`${t.id}:${id}`, e)}
            typing={t.online && !t.messages[t.messages.length - 1]?.mine ? t.name.split(' ')[0] : undefined}
            mentionOptions={PEOPLE}
            emoji
            draft={draft}
            onDraftChange={setDraft}
            onSend={send}
          />
        </div>
      </Card>
    </AppLayout>
  )
}
