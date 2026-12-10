import { Button } from '@heroui/react'
import { Bell, FolderOpen, Magnifier, Plus } from '@gravity-ui/icons'
import type { BlockDoc } from '../types'
import { EmptyBlock } from './component'

export const doc: BlockDoc = {
  slug: 'empty-block',
  name: 'EmptyBlock',
  group: 'Data',
  description: 'What a section shows before it has data: an icon, what will appear here, and the first step to take. Dashed for areas that fill up, small for cards and table bodies.',
  covers: ['Tailwind Plus empty states', 'Tabler empty', 'AntD Empty'],
  builtFrom: ['Card', 'Shape', 'Button'],
  props: [
    {
      component: 'EmptyBlock',
      rows: [
        { name: 'icon', type: 'ReactNode', description: 'Hints at what goes here.' },
        { name: 'title / description', type: 'ReactNode', description: 'What will appear and why it is empty now.' },
        { name: 'actions', type: 'ReactNode', description: 'One primary next step; a secondary link at most.' },
        { name: 'dashed', type: 'boolean', description: 'Dashed outline for areas that will fill up.' },
        { name: 'card', type: 'boolean', default: 'true', description: 'false renders it bare inside a card or table you already have.' },
        { name: 'size', type: '"sm" | "md"', default: '"md"', description: 'sm for cards and table bodies.' },
      ],
    },
  ],
  a11y: ['The title is a heading (`h3`), so the empty section is still findable by heading navigation; the icon is decorative.'],
  demos: [
    {
      title: 'First use',
      Demo: () => (
        <EmptyBlock
          dashed
          icon={<FolderOpen />}
          title="No dashboards yet"
          description="Dashboards collect charts for one service or team. Start from a template or a blank page."
          actions={
            <>
              <Button>
                <Plus />
                New dashboard
              </Button>
              <Button variant="secondary">Browse templates</Button>
            </>
          }
        />
      ),
    },
    {
      title: 'No results, small',
      description: 'Inside a table or list after filtering.',
      Demo: () => (
        <div className="grid gap-4 sm:grid-cols-2">
          <EmptyBlock size="sm" icon={<Magnifier />} title="No users match" description="Try another search or clear the filters." actions={<Button size="sm" variant="secondary">Clear filters</Button>} />
          <EmptyBlock size="sm" icon={<Bell />} title="You are all caught up" description="New alerts and mentions will show here." />
        </div>
      ),
    },
  ],
}
