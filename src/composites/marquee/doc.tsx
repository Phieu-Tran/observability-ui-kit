import { Avatar, Card } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { Marquee } from './component'

const LOGOS = ['Globex', 'Initech', 'Umbrella', 'Hooli', 'Soylent', 'Vandelay', 'Stark', 'Wayne']
const QUOTES = [
  ['Mai Tran', 'We found the slow query in two minutes, not two hours.'],
  ['Duc Nguyen', 'On-call finally sleeps through the night.'],
  ['Linh Pham', 'Dashboards our product team actually reads.'],
  ['Kenji Sato', 'Alert noise went down by 70% in a month.'],
]

export const doc: CompositeDoc = {
  slug: 'marquee',
  name: 'Marquee',
  group: 'Layout',
  description: 'A row that scrolls on its own and loops without a seam, for logo walls and testimonial strips. It pauses on hover and focus, has a Pause button (WCAG 2.2.2), fades its edges, follows RTL, and becomes a still, wrapped list when the user prefers reduced motion.',
  covers: ['Magic UI Marquee', 'Mantine Marquee (community)', 'logo carousels'],
  builtFrom: ['Button', 'Web Animations API'],
  props: [
    {
      component: 'Marquee',
      rows: [
        { name: 'children', type: 'ReactNode', description: 'The items; each becomes a list item.' },
        { name: 'speed', type: 'number', default: '40', description: 'Pixels per second.' },
        { name: 'reverse', type: 'boolean', default: 'false', description: 'Scroll the other way.' },
        { name: 'gap', type: 'number', default: '48', description: 'Space between items, px.' },
        { name: 'pauseOnHover / fade / controls', type: 'boolean', default: 'true', description: 'Pause on hover and focus, fade edges, show Pause / Play.' },
        { name: 'aria-label', type: 'string', description: 'Names the region.' },
      ],
    },
  ],
  a11y: ['The second copy that makes the loop is hidden from screen readers.', 'Pause / Play is a toggle button; reduced motion shows a static list.'],
  demos: [
    {
      title: 'Logo wall',
      Demo: () => (
        <Marquee aria-label="Customers" className="w-full" speed={50}>
          {LOGOS.map((l) => (
            <span key={l} className="text-xl font-semibold text-muted">
              {l}
            </span>
          ))}
        </Marquee>
      ),
    },
    {
      title: 'Testimonials, reversed',
      Demo: () => (
        <Marquee aria-label="What customers say" className="w-full" reverse gap={16} speed={30}>
          {QUOTES.map(([who, quote]) => (
            <Card key={who} className="w-72">
              <Card.Content className="flex flex-col gap-3">
                <p className="text-sm">“{quote}”</p>
                <span className="flex items-center gap-2 text-xs text-muted">
                  <Avatar size="sm">
                    <Avatar.Fallback>{who.split(' ').map((p) => p[0]).join('')}</Avatar.Fallback>
                  </Avatar>
                  {who}
                </span>
              </Card.Content>
            </Card>
          ))}
        </Marquee>
      ),
    },
  ],
}
