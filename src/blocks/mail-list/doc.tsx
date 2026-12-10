import { useMemo, useState } from 'react'
import { Card } from '@heroui/react'
import { Paperclip, StarFill } from '@gravity-ui/icons'
import type { BlockDoc } from '../types'
import { MailList, type MailItem } from './component'

const MAILS: MailItem[] = [
  { id: 'm1', from: 'Duc Nguyen', initials: 'DN', subject: 'Checkout cache fix: review?', preview: 'I pushed the warm-up flag behind a toggle, can you take a look before 11?', time: '9:42', unread: true, badges: <Paperclip className="size-3.5 shrink-0 text-muted" aria-label="Has attachment" /> },
  { id: 'm2', from: 'Globex billing', initials: 'GB', subject: 'Invoice INV-2026-118 paid', preview: 'Thank you, we received $84,000.00.', time: '8:15', unread: true },
  { id: 'm3', from: 'Linh Pham', initials: 'LP', subject: 'Postmortem: INC-212', preview: 'Draft is in the doc, timeline and actions included.', time: 'Yesterday', badges: <StarFill className="size-3.5 shrink-0 text-warning" aria-label="Starred" /> },
  { id: 'm4', from: 'Status page', initials: 'SP', subject: 'Weekly uptime report', preview: 'All services above 99.9% except billing (99.71%).', time: 'Mon' },
]

function Inbox() {
  const [open, setOpen] = useState('m1')
  const [q, setQ] = useState('')
  const [read, setRead] = useState<Set<string>>(new Set())
  const items = useMemo(() => MAILS.filter((m) => `${m.from} ${m.subject}`.toLowerCase().includes(q.toLowerCase())).map((m) => ({ ...m, unread: m.unread && !read.has(m.id) })), [q, read])
  return (
    <Card className="w-full overflow-hidden p-0">
      <div className="h-[420px]">
        <MailList
          items={items}
          selectedId={open}
          onSelect={(id) => {
            setOpen(id)
            setRead((r) => new Set(r).add(id))
          }}
          search={{ value: q, onChange: setQ, placeholder: 'Search mail' }}
        />
      </div>
    </Card>
  )
}

export const doc: BlockDoc = {
  slug: 'mail-list',
  name: 'MailList',
  group: 'Content',
  description: 'A list of messages beside a reading pane: sender, subject, preview and time, unread in bold with a dot, small markers (attachment, star), one selected, with search above and an empty state.',
  covers: ['Tailwind Plus stacked lists (inbox)', 'Tabler inbox list', 'Gmail-style message list'],
  builtFrom: ['ListBox', 'Avatar', 'SearchField', 'ScrollShadow'],
  props: [
    {
      component: 'MailList',
      rows: [
        { name: 'items', type: '{ id; from; initials; subject; preview?; time; unread?; badges? }[]', description: 'Newest first; `badges` are small icons after the subject (give them labels).' },
        { name: 'selectedId / onSelect', type: 'string | null / (id) => void', description: 'Mark it read in onSelect.' },
        { name: 'search', type: '{ value; onChange; placeholder? }', description: 'Search field above the list.' },
        { name: 'aria-label / emptyText', type: 'string / ReactNode', default: '"Messages" / "No messages"', description: 'Names the list.' },
      ],
    },
  ],
  a11y: ['A single-selection listbox: arrow keys move, the selection opens the message.', '"Unread" is part of each item’s accessible name, not only bold text and a dot.'],
  demos: [
    { title: 'Inbox with search', description: 'Selecting a message marks it read.', Demo: Inbox },
    {
      title: 'Empty folder',
      Demo: () => (
        <Card className="w-full overflow-hidden p-0">
          <div className="h-40">
            <MailList items={[]} onSelect={() => {}} emptyText="Nothing in Archive" />
          </div>
        </Card>
      ),
    },
  ],
}
