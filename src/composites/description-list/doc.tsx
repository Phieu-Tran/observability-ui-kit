import { Button, Chip, Link } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { DescriptionList, type DescriptionItem } from './component'

const ITEMS: DescriptionItem[] = [
  { label: 'Customer', value: 'Mai Tran' },
  { label: 'Plan', value: <Chip size="sm" variant="soft" color="accent">Business</Chip> },
  { label: 'Email', value: <Link href="#">mai@example.com</Link> },
  { label: 'Status', value: <Chip size="sm" variant="soft" color="success">Active</Chip> },
  { label: 'Created', value: 'Mar 3, 2025' },
  { label: 'Seats', value: '24 of 30' },
  { label: 'Billing address', value: '12 Nguyen Hue, District 1, Ho Chi Minh City', span: 2 },
]

export const doc: CompositeDoc = {
  slug: 'description-list',
  name: 'DescriptionList',
  group: 'Data display',
  description: 'Label/value pairs for detail pages, in 1–4 responsive columns, horizontal or stacked, plain or bordered.',
  covers: ['AntD Descriptions', 'Tabler datagrid'],
  builtFrom: ['<dl> semantics', 'Chip', 'Link', 'tailwind-variants'],
  props: [
    {
      component: 'DescriptionList',
      rows: [
        { name: 'items', type: 'DescriptionItem[]', description: '{ label, value, span? }' },
        { name: 'title / extra', type: 'ReactNode', description: 'Heading and actions.' },
        { name: 'columns', type: '1 | 2 | 3 | 4', default: '2', description: 'Columns from 640px; one column on mobile.' },
        { name: 'layout', type: '"horizontal" | "vertical"', default: '"horizontal"', description: 'Label beside or above the value.' },
        { name: 'bordered', type: 'boolean', default: 'false', description: 'Table-like cells.' },
        { name: 'size', type: '"sm" | "md"', default: '"md"', description: 'Label size.' },
      ],
    },
  ],
  a11y: ['Uses <dl>/<dt>/<dd> so screen readers pair each label with its value.'],
  demos: [
    { title: 'Horizontal with title', Demo: () => <DescriptionList title="Account" extra={<Button size="sm" variant="secondary">Edit</Button>} items={ITEMS} className="w-full" /> },
    { title: 'Vertical, 3 columns', Demo: () => <DescriptionList layout="vertical" columns={3} items={ITEMS} className="w-full" /> },
    { title: 'Bordered', Demo: () => <DescriptionList bordered items={ITEMS} className="w-full" /> },
  ],
}
