import { useEffect, useRef, useState } from 'react'
import { Button, Card, toast } from '@heroui/react'
import { Handset } from '@gravity-ui/icons'
import type { Reaction } from '../../composites/chat-message/component'
import type { BlockDoc } from '../types'
import { ChatThread, ConversationList, type ThreadMessage } from './component'

const ME = { name: 'Mai Tran', initials: 'MT' }
const T0 = new Date('2026-12-10T09:00:00')
const at = (min: number) => new Date(T0.getTime() + min * 60_000)

const THREADS = {
  duc: { name: 'Duc Nguyen', initials: 'DN', online: true, messages: [{ id: '1', body: 'Checkout p95 is back under 300 ms.', time: at(0) }, { id: '2', body: 'Rolling the cache change back out at 11?', time: at(1) }, { id: '3', mine: true, body: 'Yes, with the warm-up flag on.', time: at(3) }] as ThreadMessage[] },
  linh: { name: 'Linh Pham', initials: 'LP', online: false, messages: [{ id: '1', body: 'Postmortem draft is in the doc.', time: at(-60) }] as ThreadMessage[] },
}
type Id = keyof typeof THREADS

function Chat() {
  const [active, setActive] = useState<Id>('duc')
  const [threads, setThreads] = useState(THREADS)
  const [draft, setDraft] = useState('')
  const [reactions, setReactions] = useState<Record<string, Reaction[]>>({ '2': [{ emoji: '👍', count: 1 }] })
  const t = threads[active]
  return (
    <Card className="w-full overflow-hidden p-0">
      <div className="grid h-[440px] md:grid-cols-[16rem_1fr]">
        <ConversationList
          className="hidden border-e border-separator md:flex"
          activeId={active}
          onSelect={(id) => setActive(id as Id)}
          items={(Object.keys(threads) as Id[]).map((id) => {
            const last = threads[id].messages[threads[id].messages.length - 1]
            return { id, name: threads[id].name, initials: threads[id].initials, online: threads[id].online, preview: typeof last.body === 'string' ? last.body : '', time: last.time?.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }), unread: id === 'linh' ? 1 : 0 }
          })}
        />
        <ChatThread
          title={t.name}
          initials={t.initials}
          online={t.online}
          actions={
            <Button isIconOnly size="sm" variant="ghost" aria-label={`Call ${t.name}`} onPress={() => void toast('Calling…')}>
              <Handset />
            </Button>
          }
          me={ME}
          messages={t.messages.map((m, i, all) => (m.mine ? { ...m, status: i === all.length - 1 ? 'delivered' : 'read' } : m))}
          reactions={active === 'duc' ? reactions : {}}
          onReact={(id, emoji) => setReactions((r) => ({ ...r, [id]: [...(r[id] ?? []).filter((x) => x.emoji !== emoji), { emoji, count: 1, mine: true }] }))}
          typing={t.online ? t.name.split(' ')[0] : undefined}
          draft={draft}
          onDraftChange={setDraft}
          onSend={(text) => {
            setThreads((all) => ({ ...all, [active]: { ...all[active], messages: [...all[active].messages, { id: String(all[active].messages.length + 1), mine: true, body: text, time: at(5 + all[active].messages.length) }] } }))
            setDraft('')
          }}
        />
      </div>
    </Card>
  )
}

function Group() {
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<ThreadMessage[]>([
    { id: '1', author: { name: 'Linh Pham', initials: 'LP' }, body: 'Paging rotation for next week is up.', time: at(0) },
    { id: '2', author: { name: 'Huy Le', initials: 'HL' }, body: 'I can take Tuesday.', time: at(2) },
    { id: '3', author: { name: 'Huy Le', initials: 'HL' }, body: 'And Wednesday morning.', time: at(2) },
  ])
  return (
    <Card className="w-full overflow-hidden p-0">
      <ChatThread
        className="h-[380px]"
        title="#on-call"
        initials="#"
        me={ME}
        showNames
        dayLabel="Wednesday"
        messages={messages}
        draft={draft}
        onDraftChange={setDraft}
        onSend={(text) => {
          setMessages((l) => [...l, { id: String(l.length + 1), mine: true, body: text, time: at(5 + l.length), status: 'sent' }])
          setDraft('')
        }}
      />
    </Card>
  )
}

function Assistant() {
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)
  // Saved turns have no time: the bubbles show none.
  const [messages, setMessages] = useState<ThreadMessage[]>([
    { id: '1', mine: true, body: 'Why did checkout p95 jump at 10:40?' },
    { id: '2', body: 'A deploy of payments-api at 10:38 raised connection pool waits; p95 went from 280 ms to 910 ms.' },
  ])
  const stop = () => {
    if (timer.current) clearInterval(timer.current)
    timer.current = null
    setBusy(false)
    setMessages((l) => l.map((m, i) => (i === l.length - 1 && !m.mine ? { ...m, body: <>{m.body} <em className="text-muted">(stopped)</em></> } : m)))
  }
  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current)
  }, [])
  const answer = 'Rolling back payments-api to 4.12.1 should bring the pool waits down. I can open the deploy diff or the pool metrics next.'.split(' ')
  return (
    <Card className="w-full overflow-hidden p-0">
      <ChatThread
        className="h-[380px]"
        title="Assistant"
        initials="AI"
        dayLabel=""
        me={ME}
        messages={messages}
        busy={busy}
        onStop={stop}
        draft={draft}
        onDraftChange={setDraft}
        onSend={(text) => {
          const id = String(messages.length + 1)
          setMessages((l) => [...l, { id: `${id}q`, mine: true, body: text }, { id, body: '' }])
          setDraft('')
          setBusy(true)
          let n = 0
          timer.current = setInterval(() => {
            n += 1
            setMessages((l) => l.map((m) => (m.id === id ? { ...m, body: answer.slice(0, n).join(' ') } : m)))
            if (n >= answer.length) stop()
          }, 180)
        }}
      />
    </Card>
  )
}

export const doc: BlockDoc = {
  slug: 'chat-thread',
  name: 'ChatThread',
  group: 'Content',
  description: 'A conversation: header with presence and actions, messages grouped by author with reactions and delivery ticks, a typing indicator, and a composer with @mentions that sends on Enter. ConversationList is the list beside it, with presence, last message and unread counts.',
  covers: ['Tabler chat', 'Slack-style thread', 'Tailwind Plus chat'],
  builtFrom: ['ChatMessage', 'CommentBox', 'ListBox', 'ScrollShadow', 'Avatar', 'Badge'],
  props: [
    {
      component: 'ChatThread',
      rows: [
        { name: 'title / initials / online / actions', type: 'string / string / boolean / ReactNode', description: 'Who the conversation is with; header buttons.' },
        { name: 'me / messages', type: '{ name; initials } / { id; mine?; author?; body; time?; status? }[]', description: 'Oldest first; consecutive messages by one author are grouped.' },
        { name: 'reactions / onReact', type: 'Record<id, Reaction[]> / (id, emoji) => void', description: 'Reaction chips and the picker.' },
        { name: 'typing / dayLabel / showNames', type: 'string / string / boolean', default: 'dayLabel: "Today"', description: 'Who is typing; divider; names in group chats.' },
        { name: 'busy / onStop', type: 'boolean / () => void', description: 'A reply is being written (an assistant streaming): the composer is locked, the thread is aria-busy, and with `onStop` the send button becomes Stop.' },
        { name: 'composerDisabled / lockedPlaceholder', type: 'boolean / string', description: 'Lock the composer for another reason (archived, read-only, offline); the text shown in it while locked.' },
        { name: 'draft / onDraftChange / onSend / mentionOptions', type: 'string / (t) => void / (text, mentioned) => void / MentionOption[]', description: 'Keep a draft per conversation in the parent.' },
      ],
    },
    {
      component: 'ConversationList',
      rows: [{ name: 'items / activeId / onSelect', type: '{ id; name; initials; online?; preview?; time?; unread? }[] / string / (id) => void', description: 'Single-selection list; unread counts are part of each item’s name.' }],
    },
  ],
  a11y: ['Messages are a polite live region, so new ones are read out; each bubble starts with its author for screen readers.', 'The conversation list is a listbox: arrow keys move, Enter opens.'],
  demos: [
    { title: 'Two conversations', description: 'Switch conversations, react, and send with Enter.', Demo: Chat },
    { title: 'Assistant with Stop', description: 'Saved turns without a time. Send a question: the answer streams in, the composer locks and Stop ends it.', Demo: Assistant },
    { title: 'Group channel', description: 'Names above other people’s messages; no presence in the header.', Demo: Group },
  ],
}
