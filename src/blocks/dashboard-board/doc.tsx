import type { BlockDoc } from '../types'
import { CategoryBar } from '../../composites/category-bar/component'
import { DashboardBoard, type BoardTab } from './component'

const bar = (id: string) => <CategoryBar aria-label={id} segments={[{ id: 'a', label: 'Used', value: 62, tone: 'accent' }, { id: 'b', label: 'Free', value: 38, tone: 'neutral' }]} />
const TABS: BoardTab[] = [
  {
    id: 'a',
    label: 'Overview',
    rows: [
      { id: 'r1', title: 'Capacity', panels: [{ id: 'p1', title: 'Disk', span: 6, content: bar('Disk') }, { id: 'p2', title: 'Memory', span: 6, content: bar('Memory') }] },
      { id: 'r2', title: 'Optional', collapsed: true, panels: [{ id: 'p3', title: 'GPU', span: 12, empty: true, content: null }] },
    ],
  },
  { id: 'b', label: 'Details', rows: [{ id: 'r3', title: 'More', panels: [{ id: 'p4', title: 'Network', span: 12, content: bar('Network') }] }] },
]

export const doc: BlockDoc = {
  slug: 'dashboard-board',
  name: 'DashboardBoard',
  group: 'Data',
  description: 'A dashboard as tabs of collapsible rows of panels: an outline to jump to any panel, "Hide empty panels", and a TV mode that goes full screen and rotates the tabs, with pause.',
  covers: ['Grafana 12 dynamic dashboards (tabs, rows, outline)', 'PRTG / NOC wall rotation', 'Checkmk dashlets'],
  builtFrom: ['Tabs', 'Disclosure', 'Card', 'Switch', 'Tree', 'Widget'],
  props: [
    {
      component: 'DashboardBoard',
      rows: [
        { name: 'tabs', type: '{ id, label, rows: { id, title, collapsed?, panels: { id, title, span?, empty?, content }[] }[] }[]', description: 'span: 3 | 4 | 6 | 8 | 12 of 12 columns on wide screens.' },
        { name: 'rotateEvery', type: 'number', default: '15', description: 'Seconds per tab in TV mode.' },
        { name: 'outline', type: 'boolean', default: 'true', description: 'Tree of tabs › rows › panels on wide screens.' },
        { name: 'toolbar', type: 'ReactNode', description: 'Time range and variables, left of the switches.' },
      ],
    },
  ],
  a11y: ['Rows are disclosures (button with aria-expanded); the outline is a tree whose panels move focus to the panel.', 'TV mode keeps pause and exit buttons on screen and announces the current tab.'],
  demos: [
    { title: 'Tabs, rows, hide empty, TV mode', Demo: () => <DashboardBoard tabs={TABS} rotateEvery={5} /> },
    { title: 'Without outline', Demo: () => <DashboardBoard tabs={TABS.slice(0, 1)} outline={false} /> },
  ],
}
