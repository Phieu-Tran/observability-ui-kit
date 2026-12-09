import type { ReactNode } from 'react'
import { Avatar, Chip } from '@heroui/react'
import { CodeCommit, Rocket, TriangleExclamation } from '@gravity-ui/icons'
import type { CompositeDoc } from '../types'
import { Timeline, type TimelineItem } from './component'

const EVENTS: TimelineItem[] = [
  { id: '1', time: '09:12', title: 'Order placed', description: '3 items, $214.00', color: 'accent' },
  { id: '2', time: '09:40', title: 'Payment confirmed', color: 'success' },
  { id: '3', time: '11:05', title: 'Address check failed', description: 'Customer was asked to confirm the postcode', color: 'danger' },
  { id: '4', time: '12:30', title: 'Shipped', description: 'Tracking 1Z 999 AA1', color: 'default' },
]

const Marker = ({ children, tone }: { children: ReactNode; tone: string }) => (
  <span className={`flex size-7 items-center justify-center rounded-full ${tone} [&>svg]:size-3.5`}>{children}</span>
)

export const doc: CompositeDoc = {
  slug: 'timeline',
  name: 'Timeline',
  group: 'Data display',
  description: 'A vertical list of events with colored dots or custom markers, alternate layout, pending item and reverse order.',
  covers: ['AntD Timeline', 'Tabler timeline', 'Tabler activity'],
  builtFrom: ['Spinner', 'Avatar', 'Chip', 'semantic tokens'],
  props: [
    {
      component: 'Timeline',
      rows: [
        { name: 'items', type: 'TimelineItem[]', description: '{ id, title, description?, time?, color?, marker?, extra? }' },
        { name: 'mode', type: '"left" | "alternate"', default: '"left"', description: 'Alternate puts the time on the opposite side from 640px.' },
        { name: 'pending', type: 'ReactNode', description: 'Last item with a spinner.' },
        { name: 'reverse', type: 'boolean', default: 'false', description: 'Newest first.' },
      ],
    },
  ],
  a11y: ['Ordered list in chronological order; dots are decorative, meaning is in the text.'],
  demos: [
    { title: 'Colors', Demo: () => <Timeline items={EVENTS} /> },
    { title: 'Alternate with pending', Demo: () => <Timeline items={EVENTS.slice(0, 3)} mode="alternate" pending="Waiting for carrier…" /> },
    {
      title: 'Custom markers (activity feed)',
      Demo: () => (
        <Timeline
          aria-label="Activity"
          items={[
            {
              id: 'a',
              time: '2 min ago',
              title: 'Deploy v2.14.0',
              marker: (
                <Marker tone="bg-accent-soft text-accent-soft-foreground">
                  <Rocket />
                </Marker>
              ),
              extra: <Chip size="sm" variant="soft" color="success">production</Chip>,
            },
            {
              id: 'b',
              time: '18 min ago',
              title: 'Mai Tran pushed 3 commits',
              marker: (
                <Avatar size="sm" className="size-7">
                  <Avatar.Fallback>MT</Avatar.Fallback>
                </Avatar>
              ),
            },
            {
              id: 'c',
              time: '1 h ago',
              title: 'Merged #482 “Fix checkout totals”',
              marker: (
                <Marker tone="bg-default text-foreground">
                  <CodeCommit />
                </Marker>
              ),
            },
            {
              id: 'd',
              time: '3 h ago',
              title: 'Error rate above 2%',
              marker: (
                <Marker tone="bg-danger-soft text-danger-soft-foreground">
                  <TriangleExclamation />
                </Marker>
              ),
            },
          ]}
        />
      ),
    },
  ],
}
