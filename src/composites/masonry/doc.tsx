import { Card } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { PHOTOS } from '../_demo/art'
import { Image } from '../image/component'
import { Masonry } from './component'

const NOTES = [
  'Ship the date range picker to every chart.',
  'Postmortem for INC-212 is ready for review. Thanks everyone who joined the call on Tuesday, the timeline is in the doc.',
  'Disk on node-7 at 88%.',
  'Design review moved to Thursday 16:30.',
  'We will retire the old status page on the 20th. Subscribers are migrated automatically and keep their channels.',
  'Billing v4.9 rollback done.',
  'New role: Viewer can read traces.',
]

export const doc: CompositeDoc = {
  slug: 'masonry',
  name: 'Masonry',
  group: 'Layout',
  description: 'Items of different heights packed into columns, each going to the shortest one. Columns follow the container width; DOM and tab order stay in item order.',
  covers: ['AntD Masonry', 'Pinterest-style grids'],
  builtFrom: ['ResizeObserver', 'any content (Card, Image)'],
  props: [
    {
      component: 'Masonry',
      rows: [
        { name: 'items / getKey / render', type: 'T[] / (T) => string / (T, i) => ReactNode', description: 'Data, stable keys and how to draw each item.' },
        { name: 'columns', type: 'number | { base, sm, md, lg, xl }', default: '{ base: 1, sm: 2, lg: 3 }', description: 'Fixed or by container width.' },
        { name: 'gap', type: 'number', default: '16', description: 'Gap in px, both directions.' },
        { name: 'aria-label', type: 'string', description: 'Turns the grid into a named list.' },
      ],
    },
  ],
  a11y: ['Items are positioned visually but keep their order in the DOM, so reading and tab order follow the data.', 'Movement on re-layout is off with reduced motion.'],
  demos: [
    {
      title: 'Photos',
      Demo: () => (
        <Masonry
          aria-label="Photos"
          items={PHOTOS}
          getKey={(p) => p.id}
          columns={{ base: 2, md: 3, lg: 4 }}
          gap={12}
          className="w-full"
          render={(p) => <Image src={p.src} alt={p.alt} ratio={`${p.width} / ${p.height}`} caption={p.alt} />}
        />
      ),
    },
    {
      title: 'Notes',
      Demo: () => (
        <Masonry
          items={NOTES}
          getKey={(n) => n}
          columns={{ base: 1, sm: 2, lg: 3 }}
          className="w-full"
          render={(n) => (
            <Card>
              <Card.Content className="text-sm">{n}</Card.Content>
            </Card>
          )}
        />
      ),
    },
  ],
}
