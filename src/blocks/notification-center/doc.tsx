import { useState } from 'react'
import { Button, Popover, toast, Badge } from '@heroui/react'
import { Bell, Rocket, TriangleExclamation } from '@gravity-ui/icons'
import type { BlockDoc } from '../types'
import { NotificationCenter, type NotificationCenterItem } from './component'

const MIN = 60000
export const demoNotifications = (now = Date.now()): NotificationCenterItem[] => [
  { id: 'n1', title: 'Mai Tran mentioned you in “Checkout redesign”', body: '@you can you check the empty state copy before Friday?', at: new Date(now - 6 * MIN), unread: true, kind: 'mentions', actor: { name: 'Mai Tran', initials: 'MT' } },
  { id: 'n2', title: 'checkout-api p95 latency above 800 ms', body: 'Fired 12 min ago in eu-west-1', at: new Date(now - 12 * MIN), unread: true, icon: <TriangleExclamation />, actions: <Button size="sm" variant="secondary">Acknowledge</Button> },
  { id: 'n3', title: 'Duc Nguyen assigned you “Fix CSV export quotes”', at: new Date(now - 3 * 60 * MIN), unread: true, kind: 'assigned', actor: { name: 'Duc Nguyen', initials: 'DN' } },
  { id: 'n4', title: 'Deploy of web v4.2.1 finished', at: new Date(now - 26 * 60 * MIN), icon: <Rocket /> },
  { id: 'n5', title: 'Linh Pham replied to your comment', body: 'Agreed, let’s keep the old flow behind a flag.', at: new Date(now - 30 * 60 * MIN), kind: 'mentions', actor: { name: 'Linh Pham', initials: 'LP' } },
  { id: 'n6', title: 'Your trial ends in 3 days', at: new Date(now - 4 * 24 * 60 * MIN) },
]

function Panel() {
  const [items, setItems] = useState(() => demoNotifications())
  return (
    <div className="w-full max-w-md rounded-2xl border border-separator bg-surface">
      <NotificationCenter
        items={items}
        tabs={[{ id: 'mentions', label: 'Mentions' }, { id: 'assigned', label: 'Assigned' }]}
        onOpen={(n) => {
          setItems((l) => l.map((x) => (x.id === n.id ? { ...x, unread: false } : x)))
          toast('Opening…')
        }}
        onMarkRead={(ids) => setItems((l) => l.map((x) => (ids.includes(x.id) ? { ...x, unread: false } : x)))}
        onMarkAllRead={() => setItems((l) => l.map((x) => ({ ...x, unread: false })))}
        onSettings={() => toast('Settings')}
        maxHeight={420}
      />
    </div>
  )
}

function FromBell() {
  const [items, setItems] = useState(() => demoNotifications())
  const unread = items.filter((n) => n.unread).length
  return (
    <Popover>
      <Badge.Anchor>
        <Button isIconOnly variant="secondary" aria-label={`Notifications, ${unread} unread`}>
          <Bell />
        </Button>
        {unread > 0 && (
          <Badge color="danger" size="sm">
            {unread}
          </Badge>
        )}
      </Badge.Anchor>
      <Popover.Content className="w-[min(26rem,calc(100vw-2rem))] p-0">
        <Popover.Dialog aria-label="Notifications" className="p-0">
          <NotificationCenter items={items} onOpen={(n) => setItems((l) => l.map((x) => (x.id === n.id ? { ...x, unread: false } : x)))} onMarkAllRead={() => setItems((l) => l.map((x) => ({ ...x, unread: false })))} maxHeight={360} />
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  )
}

export const doc: BlockDoc = {
  slug: 'notification-center',
  name: 'NotificationCenter',
  group: 'Notices',
  description: 'A full notification inbox: All, Unread and your own tabs (Mentions, Assigned), items grouped by Today / Yesterday / date with who did it or an icon, unread marks you can clear one by one or all at once, inline actions and a settings button. Put it in a Popover from a bell or in a side sheet.',
  covers: ['Linear / GitHub inbox', 'Novu / Knock notification feed', 'Mantine Notifications center'],
  builtFrom: ['Tabs', 'Avatar', 'Button', 'Popover (in the demo)'],
  props: [
    {
      component: 'NotificationCenter',
      rows: [
        { name: 'items', type: '{ id, title, body?, at, unread?, kind?, actor?, icon?, actions? }[]', description: 'Any order; shown newest first.' },
        { name: 'tabs', type: '{ id, label }[]', description: 'Extra tabs by `kind`.' },
        { name: 'onOpen / onMarkRead / onMarkAllRead / onSettings', type: 'callbacks', description: 'Open one, clear one or all, go to settings.' },
        { name: 'footer / maxHeight', type: 'ReactNode / number', default: '— / 480', description: 'Load more under the list; list height.' },
      ],
    },
  ],
  a11y: ['A labelled section with tabs; each day is a labelled group.', 'The whole row opens the notification (one button per row); unread is said in words; Mark as read is its own button.'],
  demos: [
    { title: 'Panel', Demo: Panel },
    { title: 'From a bell', Demo: FromBell },
  ],
}
