import { Avatar, Button, Chip, Link } from '@heroui/react'
import { EllipsisVertical } from '@gravity-ui/icons'
import type { CompositeDoc } from '../types'
import { List, type ListItemData } from './component'

const people: ListItemData[] = [
  { id: '1', title: 'Mai Tran', description: 'mai@example.com', avatar: <Avatar size="sm"><Avatar.Fallback>MT</Avatar.Fallback></Avatar>, extra: <Chip size="sm" variant="soft" color="accent">Owner</Chip> },
  { id: '2', title: 'Duc Nguyen', description: 'duc@example.com', avatar: <Avatar size="sm"><Avatar.Fallback>DN</Avatar.Fallback></Avatar>, extra: <Chip size="sm" variant="soft">Editor</Chip> },
  { id: '3', title: 'Linh Pham', description: 'linh@example.com', avatar: <Avatar size="sm"><Avatar.Fallback>LP</Avatar.Fallback></Avatar>, extra: <Chip size="sm" variant="soft">Viewer</Chip> },
]

const actions = (name: string) => (
  <Button isIconOnly size="sm" variant="ghost" aria-label={`More actions for ${name}`}>
    <EllipsisVertical />
  </Button>
)

export const doc: CompositeDoc = {
  slug: 'list',
  name: 'List',
  group: 'Data display',
  description: 'Rows with avatar, title, description, meta and actions; header/footer, bordered card style, three densities, loading and empty states.',
  covers: ['AntD List', 'Tabler list group', 'Tabler lists'],
  builtFrom: ['Separator', 'Skeleton', 'EmptyState', 'Avatar', 'Chip', 'Button'],
  props: [
    {
      component: 'List',
      rows: [
        { name: 'items', type: 'ListItemData[]', description: '{ id, title, description?, avatar?, extra?, actions? }' },
        { name: 'header / footer', type: 'ReactNode', description: 'Top and bottom rows.' },
        { name: 'bordered', type: 'boolean', default: 'false', description: 'Card style with border.' },
        { name: 'size', type: '"sm" | "md" | "lg"', default: '"md"', description: 'Row density.' },
        { name: 'loading / loadingRows', type: 'boolean / number', default: 'false / 3', description: 'Skeleton rows.' },
        { name: 'emptyContent', type: 'ReactNode', default: '"No items"', description: 'Shown when items is empty.' },
      ],
    },
  ],
  a11y: ['Semantic <ul>/<li>; loading sets aria-busy on the section.', 'Icon-only actions carry per-row labels.'],
  demos: [
    {
      title: 'Bordered with header and actions',
      Demo: () => (
        <List
          className="w-full max-w-lg"
          bordered
          aria-label="Members"
          header="Members"
          footer={<Link href="#">Invite people</Link>}
          items={people.map((p) => ({ ...p, actions: actions(String(p.title)) }))}
        />
      ),
    },
    { title: 'Compact', Demo: () => <List className="w-full max-w-lg" size="sm" items={people} /> },
    {
      title: 'Loading and empty',
      Demo: () => (
        <div className="grid w-full gap-4 sm:grid-cols-2">
          <List bordered loading items={[]} />
          <List bordered items={[]} emptyContent="No members yet" />
        </div>
      ),
    },
  ],
}
