import { useState } from 'react'
import type { CompositeDoc } from '../types'
import { ChatDivider, ChatMessage, ChatTyping, type Reaction } from './component'

const T = (h: number, m: number) => new Date(2026, 11, 9, h, m)
const LINH = { name: 'Linh Bui', initials: 'LB' }
const ME = { name: 'Mai Tran', initials: 'MT' }

function Thread() {
  const [reactions, setReactions] = useState<Reaction[]>([{ emoji: '👍', count: 2 }, { emoji: '🎉', count: 1, mine: true }])
  const react = (e: string) =>
    setReactions((rs) => {
      const r = rs.find((x) => x.emoji === e)
      if (!r) return [...rs, { emoji: e, count: 1, mine: true }]
      const next = { ...r, mine: !r.mine, count: r.count + (r.mine ? -1 : 1) }
      return next.count ? rs.map((x) => (x.emoji === e ? next : x)) : rs.filter((x) => x.emoji !== e)
    })
  return (
    <ol className="flex w-full max-w-lg flex-col gap-3" aria-label="Messages">
      <ChatDivider>Today</ChatDivider>
      <ChatMessage author={LINH} time={T(9, 12)} showName>
        Checkout p95 is back under 300 ms.
      </ChatMessage>
      <ChatMessage author={LINH} time={T(9, 12)} grouped reactions={reactions} onReact={react}>
        The rollback did it. Postmortem draft is in Files.
      </ChatMessage>
      <ChatMessage author={ME} time={T(9, 14)} mine status="read">
        Great work! I will review it after standup.
      </ChatMessage>
      <ChatMessage author={ME} time={T(9, 15)} mine status="delivered" grouped>
        Tagging billing too.
      </ChatMessage>
      <li>
        <ChatTyping name="Linh" />
      </li>
    </ol>
  )
}

export const doc: CompositeDoc = {
  slug: 'chat-message',
  name: 'ChatMessage',
  group: 'Data display',
  description: 'A chat message with avatar, bubble, time and delivery ticks; emoji reactions as toggle buttons and a reaction picker; grouping for consecutive messages; plus a day divider and a typing indicator.',
  covers: ['Tabler chat', 'Slack-style reactions', 'messenger delivery ticks'],
  builtFrom: ['Avatar', 'ToggleButton', 'Popover', 'Button', '@gravity-ui/icons'],
  props: [
    {
      component: 'ChatMessage',
      rows: [
        { name: 'author / mine / time', type: '{ name, initials } / boolean / Date', description: 'Who, which side, when.' },
        { name: 'status', type: '"sending" | "sent" | "delivered" | "read"', description: 'Ticks on the user’s own messages.' },
        { name: 'reactions / onReact', type: '{ emoji, count, mine? }[] / (emoji) => void', description: 'Reaction toggles; onReact also shows the picker.' },
        { name: 'grouped / showName', type: 'boolean', description: 'Hide the avatar for a run; show names in group chats.' },
      ],
    },
    { component: 'ChatDivider / ChatTyping', rows: [{ name: 'children / name', type: 'ReactNode / string', description: 'Day separator; "Linh is typing…".' }] },
  ],
  a11y: ['Each message starts with a visually hidden author ("You:"), the time is a <time> element, ticks have text.', 'Reactions are toggle buttons named "🎉 1, including you".'],
  demos: [
    { title: 'Thread', Demo: Thread },
    {
      title: 'Sending states',
      Demo: () => (
        <ol className="flex w-full max-w-lg flex-col gap-2" aria-label="Delivery states">
          {(['sending', 'sent', 'delivered', 'read'] as const).map((s, i) => (
            <ChatMessage key={s} author={ME} mine time={T(10, i)} status={s} grouped={i > 0}>
              Status: {s}
            </ChatMessage>
          ))}
        </ol>
      ),
    },
  ],
}
