import { toast } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { TreemapChart, type TreemapNode } from './component'

const STORAGE: TreemapNode[] = [
  { id: 'media', name: 'Media', children: [{ id: 'video', name: 'Video', value: 412 }, { id: 'photos', name: 'Photos', value: 186 }, { id: 'audio', name: 'Audio', value: 54 }] },
  { id: 'docs', name: 'Documents', children: [{ id: 'pdf', name: 'PDF', value: 96 }, { id: 'sheets', name: 'Sheets', value: 41 }, { id: 'slides', name: 'Slides', value: 63 }] },
  { id: 'backups', name: 'Backups', value: 280 },
  { id: 'code', name: 'Code', children: [{ id: 'repos', name: 'Repositories', value: 72 }, { id: 'artifacts', name: 'Build artifacts', value: 118 }] },
  { id: 'other', name: 'Other', value: 38 },
]

const SPEND: TreemapNode[] = [
  { id: 'compute', name: 'Compute', value: 18400 },
  { id: 'db', name: 'Databases', value: 9200 },
  { id: 'storage', name: 'Storage', value: 4100 },
  { id: 'network', name: 'Network', value: 3300 },
  { id: 'obs', name: 'Observability', value: 2600 },
  { id: 'ai', name: 'AI APIs', value: 5100 },
]

export const doc: CompositeDoc = {
  slug: 'treemap-chart',
  name: 'TreemapChart',
  group: 'Charts',
  description: 'Parts of a whole as nested boxes sized by value: storage by folder, spend by service, bundle size by package. Click a box (or its chip below) to zoom in; the breadcrumb goes back. Every level has a table view.',
  covers: ['Recharts Treemap', 'AntD Charts Treemap', 'disk usage / cloud cost breakdowns'],
  builtFrom: ['recharts', 'Breadcrumbs', 'chart frame (table view)'],
  props: [
    {
      component: 'TreemapChart',
      rows: [
        { name: 'data', type: '{ id, name, value?, children?, slot? }[]', description: 'Leaves have a value; parents add up their children.' },
        { name: 'drillDown', type: 'boolean', default: 'true', description: 'Zoom into a box with children.' },
        { name: 'onSelect', type: '(node) => void', description: 'Called for any box pressed.' },
        { name: 'formatValue / height', type: '(v) => string / number', default: '320', description: 'Value format and height.' },
      ],
    },
  ],
  a11y: ['The boxes are one image with a summary of the shares; boxes with children also get buttons below, so drilling down works from the keyboard.', 'The breadcrumb is a HeroUI Breadcrumbs.'],
  demos: [
    { title: 'Storage, with drill-down', Demo: () => <TreemapChart title="Storage used" description="GB by kind of file" data={STORAGE} formatValue={(v) => `${v} GB`} /> },
    {
      title: 'Monthly cloud spend',
      Demo: () => <TreemapChart title="Cloud spend, March" data={SPEND} height={260} formatValue={(v) => `$${(v / 1000).toFixed(1)}k`} onSelect={(n) => toast(n.name)} />,
    },
  ],
}
