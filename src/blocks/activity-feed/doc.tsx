import { useState } from 'react'
import { Link } from '@heroui/react'
import { CircleExclamation, Comment, Gear, PersonPlus, Rocket } from '@gravity-ui/icons'
import type { BlockDoc } from '../types'
import { ActivityFeed, type ActivityEntry } from './component'

const ITEMS: ActivityEntry[] = [
  { id: 'e1', day: 'Today', actor: { name: 'CI', initials: 'CI' }, action: 'deployed', target: 'checkout v2.14.0', time: '1 h ago', icon: <Rocket /> },
  { id: 'e2', day: 'Today', actor: { name: 'Duc Nguyen', initials: 'DN' }, action: 'commented on', target: 'INC-212 Checkout latency', time: '2 h ago', icon: <Comment />, detail: '“Rolled back the cache change; p95 is back under 300 ms.”' },
  { id: 'e3', day: 'Today', actor: { name: 'Linh Pham', initials: 'LP' }, action: 'opened incident', target: 'INC-212', time: '2 h ago', icon: <CircleExclamation /> },
  { id: 'e4', day: 'Yesterday', actor: { name: 'Mai Tran', initials: 'MT' }, action: 'invited', target: 'emma.garcia@acme.io', time: '18:20', icon: <PersonPlus /> },
  { id: 'e5', day: 'Yesterday', actor: { name: 'Huy Le', initials: 'HL' }, action: 'changed flag', target: 'new-pricing → 20%', time: '11:05', icon: <Gear /> },
]

function Paged() {
  const [n, setN] = useState(3)
  return <ActivityFeed items={ITEMS.slice(0, n)} onLoadMore={n < ITEMS.length ? () => setN((v) => v + 2) : undefined} />
}

export const doc: BlockDoc = {
  slug: 'activity-feed',
  name: 'ActivityFeed',
  group: 'Data',
  description: 'Who did what to what, and when: avatar with an event icon, the actor, verb and target, an optional quoted comment, grouped by day, with "Load more".',
  covers: ['Tailwind Plus feeds', 'Tabler activity', 'GitHub-style activity log'],
  builtFrom: ['Avatar', 'Card', 'Button'],
  props: [
    {
      component: 'ActivityFeed',
      rows: [
        { name: 'items', type: 'ActivityEntry[]', description: '`{ id, actor: { name, initials, avatarSrc? }, action, target?, time, detail?, icon?, day? }`, newest first.' },
        { name: 'title / action', type: 'ReactNode', description: 'Wraps the feed in a card with this heading and a header link.' },
        { name: 'onLoadMore', type: '() => void', description: 'Shows "Load more"; leave undefined when there is no more.' },
        { name: 'emptyText', type: 'ReactNode', default: '"No activity yet."', description: 'Shown with no items.' },
      ],
    },
  ],
  a11y: ['Each entry reads as one sentence ("Duc Nguyen commented on INC-212…"); avatars and icons are decorative.', 'Day groups are named sections with a heading.'],
  demos: [
    { title: 'In a card, grouped by day', Demo: () => <ActivityFeed title="Activity" action={<Link href="#all" className="text-sm">View all</Link>} items={ITEMS} /> },
    { title: 'Load more', description: 'Without a card, two entries at a time.', Demo: Paged },
  ],
}
