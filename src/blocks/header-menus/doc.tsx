import { useState } from 'react'
import { toast } from '@heroui/react'
import { ArrowRightFromSquare, Gear, Person, Wallet } from '@gravity-ui/icons'
import type { BlockDoc } from '../types'
import { NotificationMenu, UserMenu, type NotificationItem } from './component'

const SEED: NotificationItem[] = [
  { id: 'n1', title: 'Billing unavailable', body: 'Critical alert fired on billing', time: '7 min ago', unread: true },
  { id: 'n2', title: 'Duc mentioned you', body: '“@Mai can you review the checkout fix?”', time: '25 min ago', unread: true },
  { id: 'n3', title: 'checkout v2.14.0 deployed', body: 'Rolled out to production by CI #9812', time: '1 h ago', unread: false },
]

function Notifications({ initial }: { initial: NotificationItem[] }) {
  const [items, setItems] = useState(initial)
  return (
    <NotificationMenu
      items={items}
      onOpen={(n) => {
        setItems((l) => l.map((x) => (x.id === n.id ? { ...x, unread: false } : x)))
        toast(`Open: ${n.title}`)
      }}
      onMarkAllRead={() => setItems((l) => l.map((x) => ({ ...x, unread: false })))}
    />
  )
}

const ACCOUNT = [
  { id: 'profile', label: 'Profile', icon: <Person /> },
  { id: 'settings', label: 'Settings', icon: <Gear /> },
  { id: 'billing', label: 'Billing', icon: <Wallet /> },
  { id: 'sign-out', label: 'Sign out', icon: <ArrowRightFromSquare />, danger: true },
]

export const doc: BlockDoc = {
  slug: 'header-menus',
  name: 'UserMenu / NotificationMenu',
  group: 'Page frame',
  description: 'The two menus at the end of an app header: the account menu (avatar, name, role; sign out set apart) and the notification bell with an unread count.',
  covers: ['Tabler user and notification dropdowns', 'Tailwind Plus profile dropdowns'],
  builtFrom: ['Dropdown', 'Avatar', 'Badge', 'Button'],
  props: [
    {
      component: 'UserMenu',
      rows: [
        { name: 'name / detail / initials', type: 'string', description: 'Shown on the trigger; the name and detail are visually hidden on phones but still name the button.' },
        { name: 'avatarSrc', type: 'string', description: 'Photo; initials show while it loads or if it fails.' },
        { name: 'items', type: '{ id; label; icon?; danger? }[]', description: 'Danger items go last, after a separator.' },
        { name: 'onAction', type: '(id: string) => void', description: 'Navigate or sign out.' },
      ],
    },
    {
      component: 'NotificationMenu',
      rows: [
        { name: 'items', type: '{ id; title; body?; time?; unread? }[]', description: 'Newest first. The parent keeps them, so read state survives navigation.' },
        { name: 'onOpen', type: '(item) => void', description: 'Mark read and go to the source.' },
        { name: 'onMarkAllRead', type: '() => void', description: 'Adds "Mark all as read" while something is unread.' },
        { name: 'title / emptyText', type: 'string / ReactNode', default: '"Notifications"', description: 'Heading and the empty message.' },
      ],
    },
  ],
  a11y: [
    'The bell is named with the unread count ("Notifications, 2 unread"); unread rows also say "(unread)", not only a dot.',
    'The account button is named by its visible text (WCAG 2.5.3), and the avatar is decorative.',
    'Both are React Aria menus: arrow keys, typeahead, Escape returns focus to the trigger.',
  ],
  demos: [
    {
      title: 'App header',
      Demo: () => (
        <div className="flex items-center justify-end gap-2 rounded-2xl border border-separator p-2">
          <Notifications initial={SEED} />
          <UserMenu name="Mai Tran" detail="Owner" initials="MT" items={ACCOUNT} onAction={(id) => void toast(id === 'sign-out' ? 'Signed out' : `Open ${id}`)} />
        </div>
      ),
    },
    {
      title: 'Nothing unread',
      Demo: () => (
        <div className="flex items-center justify-end gap-2 rounded-2xl border border-separator p-2">
          <Notifications initial={[]} />
          <UserMenu name="Duc Nguyen" detail="duc@acme.io" initials="DN" items={ACCOUNT.slice(0, 2)} onAction={(id) => void toast(id)} />
        </div>
      ),
    },
  ],
}
