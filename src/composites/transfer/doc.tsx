import { useState } from 'react'
import { Avatar } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { PERMISSIONS } from '../_demo/pickers'
import { Transfer } from './component'

function Permissions() {
  const [keys, setKeys] = useState<string[]>(['dash.read', 'logs.read'])
  return (
    <div className="flex w-full flex-col gap-2">
      <Transfer dataSource={PERMISSIONS} targetKeys={keys} onChange={setKeys} titles={['Available', 'Granted']} showSearch className="w-full max-w-2xl" />
      <p className="text-sm text-muted">Granted: {keys.join(', ') || 'none'}</p>
    </div>
  )
}

const MEMBERS = ['Mai Tran', 'Duc Do', 'Linh Bui', 'Huy Tanaka', 'Thao Tanaka', 'Minh Rossi'].map((name, i) => ({
  key: `m${i}`,
  title: name,
  description: ['SRE', 'Design', 'Product', 'Backend', 'Frontend', 'Data'][i],
}))

export const doc: CompositeDoc = {
  slug: 'transfer',
  name: 'Transfer',
  group: 'Inputs & feedback',
  description: 'Move items between two lists: check items on either side and send them across. Select-all with a mixed state, search per side, counts, disabled items, stacked layout on phones.',
  covers: ['AntD Transfer', 'AntD Transfer showSearch / oneWay'],
  builtFrom: ['ListBox (multiple)', 'Checkbox (indeterminate)', 'SearchField', 'Button', 'Label', 'Description'],
  props: [
    {
      component: 'Transfer',
      rows: [
        { name: 'dataSource', type: 'TransferItem[]', description: '{ key, title, description?, disabled? }' },
        { name: 'targetKeys / defaultTargetKeys / onChange', type: 'string[]', description: 'Keys on the right; onChange(next, direction, moved).' },
        { name: 'titles', type: '[ReactNode, ReactNode]', default: '["Available", "Selected"]', description: 'Headings of the two lists.' },
        { name: 'listNames', type: '[string, string]', description: 'Accessible names when titles are not plain text.' },
        { name: 'showSearch', type: 'boolean', default: 'false', description: 'A SearchField above each list.' },
        { name: 'listHeight', type: 'number', default: '240', description: 'Scroll height of each list.' },
        { name: 'renderItem', type: '(item) => ReactNode', description: 'Custom row content.' },
      ],
    },
  ],
  a11y: ['Each side is a labelled region with a multi-select ListBox; select-all is a named checkbox with a mixed state.', 'Move buttons name their destination ("Move to Granted") and are disabled until something is checked.'],
  demos: [
    { title: 'Permissions', Demo: Permissions },
    {
      title: 'Custom rows (on-call rotation)',
      Demo: () => (
        <Transfer
          dataSource={MEMBERS}
          defaultTargetKeys={['m0', 'm3']}
          titles={['Team', 'On call this week']}
          listHeight={200}
          className="w-full max-w-2xl"
          renderItem={(m) => (
            <span className="flex items-center gap-2">
              <Avatar size="sm" className="size-6" aria-hidden>
                <Avatar.Fallback className="text-[10px]">{m.title.split(' ').map((w) => w[0]).join('')}</Avatar.Fallback>
              </Avatar>
              <span className="flex flex-col">
                <span className="text-sm">{m.title}</span>
                <span className="text-xs text-muted">{m.description}</span>
              </span>
            </span>
          )}
        />
      ),
    },
  ],
}
