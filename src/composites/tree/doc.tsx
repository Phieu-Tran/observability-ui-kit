import { useState } from 'react'
import { File, Folder } from '@gravity-ui/icons'
import type { CompositeDoc } from '../types'
import { Tree, type TreeNode } from './component'

const FILES: TreeNode[] = [
  {
    id: 'src',
    label: 'src',
    icon: <Folder />,
    children: [
      { id: 'components', label: 'components', icon: <Folder />, children: [{ id: 'button', label: 'Button.tsx', icon: <File /> }, { id: 'card', label: 'Card.tsx', icon: <File /> }] },
      { id: 'app', label: 'App.tsx', icon: <File /> },
      { id: 'main', label: 'main.tsx', icon: <File /> },
    ],
  },
  { id: 'pkg', label: 'package.json', icon: <File /> },
  { id: 'readme', label: 'README.md', icon: <File />, disabled: true },
]

const PERMS: TreeNode[] = [
  { id: 'billing', label: 'Billing', children: [{ id: 'invoices.read', label: 'View invoices' }, { id: 'invoices.pay', label: 'Pay invoices' }] },
  { id: 'team', label: 'Team', children: [{ id: 'members.read', label: 'View members' }, { id: 'members.invite', label: 'Invite members' }, { id: 'members.remove', label: 'Remove members' }] },
]

function Checkable() {
  const [sel, setSel] = useState(new Set(['invoices.read', 'members.read', 'members.invite']))
  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row">
      <Tree aria-label="Permissions" items={PERMS} selectionMode="multiple" selectedKeys={sel} onSelectionChange={setSel} defaultExpandedKeys={['billing', 'team']} className="w-64" />
      <p className="text-sm text-muted">Selected: {[...sel].join(', ') || 'none'}</p>
    </div>
  )
}

function Single() {
  const [sel, setSel] = useState(new Set(['app']))
  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row">
      <Tree aria-label="Files" items={FILES} selectionMode="single" selectedKeys={sel} onSelectionChange={setSel} defaultExpandedKeys={['src']} className="w-64" />
      <p className="text-sm text-muted">Open file: {[...sel][0]}</p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'tree',
  name: 'Tree',
  group: 'Inputs & feedback',
  description: 'Hierarchical list with expand/collapse, full keyboard navigation (WAI-ARIA tree), single selection, and tri-state checkboxes that propagate between parents and children.',
  covers: ['AntD Tree', 'AntD DirectoryTree', 'Tabler file tree'],
  builtFrom: ['Checkbox (indeterminate)', '@gravity-ui/icons', 'ARIA tree pattern'],
  props: [
    {
      component: 'Tree',
      rows: [
        { name: 'items', type: 'TreeNode[]', description: '{ id, label, textValue?, icon?, children?, disabled? }' },
        { name: 'aria-label', type: 'string', description: 'Required name for the tree.' },
        { name: 'selectionMode', type: '"none" | "single" | "multiple"', default: '"none"', description: 'Navigation, one active node, or checkboxes.' },
        { name: 'selectedKeys / defaultSelectedKeys / onSelectionChange', type: 'Set<string>', description: 'In multiple mode, keys are leaf ids; parents show checked/mixed from their leaves.' },
        { name: 'defaultExpandedKeys', type: 'Iterable<string>', description: 'Initially open nodes.' },
        { name: 'onAction', type: '(node) => void', description: 'Enter / click on a node.' },
      ],
    },
  ],
  a11y: ['role="tree"/"treeitem"/"group" with aria-level, aria-expanded, aria-selected or aria-checked="mixed".', 'Arrow keys move and expand/collapse, Home/End jump, Enter/Space activate; one tab stop.'],
  demos: [
    { title: 'Checkable (permissions)', Demo: Checkable },
    { title: 'Single selection (files)', Demo: Single },
    { title: 'Navigation only', Demo: () => <Tree aria-label="Project" items={FILES} defaultExpandedKeys={['src', 'components']} className="w-64" /> },
  ],
}
