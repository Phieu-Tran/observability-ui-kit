import { useState } from 'react'
import { toast } from '@heroui/react'
import { ArrowDownToLine, Copy, PencilToSquare, TrashBin } from '@gravity-ui/icons'
import type { CompositeDoc } from '../types'
import { ContextMenu, type ContextMenuEntry } from './component'

const FILES = ['Q3 report.pdf', 'Brand kit.zip', 'Roadmap.md', 'Team photo.jpg']

function FileList() {
  const [files, setFiles] = useState(FILES)
  const items = (target: HTMLElement): ContextMenuEntry[] => {
    const name = target.closest('[data-file]')?.getAttribute('data-file')
    if (!name) return []
    return [
      { id: 'open', label: 'Open', shortcut: 'Enter' },
      { id: 'rename', label: 'Rename', icon: <PencilToSquare />, shortcut: 'F2' },
      { id: 'copy', label: 'Copy link', icon: <Copy /> },
      { id: 'download', label: 'Download', icon: <ArrowDownToLine /> },
      {
        id: 'move',
        label: 'Move to',
        children: [
          { id: 'move:design', label: 'Design' },
          { id: 'move:finance', label: 'Finance' },
          { id: 'move:archive', label: 'Archive' },
        ],
      },
      'separator',
      { id: 'delete', label: 'Delete', icon: <TrashBin />, danger: true, shortcut: 'Del' },
    ]
  }
  return (
    <ContextMenu
      aria-label="File actions"
      items={items}
      onAction={(id, target) => {
        const name = target.closest('[data-file]')?.getAttribute('data-file') ?? ''
        if (id === 'delete') setFiles((f) => f.filter((x) => x !== name))
        toast(`${id} · ${name}`)
      }}
    >
      <ul className="flex flex-col divide-y divide-separator rounded-2xl border border-separator">
        {files.map((f) => (
          <li key={f} data-file={f} tabIndex={0} className="cursor-default px-3 py-2 text-sm outline-none hover:bg-default focus-visible:ring-2 focus-visible:ring-focus">
            {f}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted">Right-click a file, long-press it on a phone, or focus it and press Shift + F10.</p>
    </ContextMenu>
  )
}

export const doc: CompositeDoc = {
  slug: 'context-menu',
  name: 'ContextMenu',
  group: 'Inputs & feedback',
  description:
    'A right-click menu at the pointer, also opened by a long press on touch screens and by Shift + F10 or the Menu key. Items can depend on what was clicked, with icons, shortcuts, separators, danger items and submenus. Built on HeroUI Dropdown.',
  covers: ['AntD Dropdown trigger="contextMenu"', 'Radix / shadcn ContextMenu', 'Mantine contextmenu'],
  builtFrom: ['Dropdown', 'Label', 'Kbd', 'Separator'],
  props: [
    {
      component: 'ContextMenu',
      rows: [
        { name: 'children', type: 'ReactNode', description: 'The area that opens the menu.' },
        { name: 'items', type: 'ContextMenuEntry[] | (target) => ContextMenuEntry[]', description: 'Items, or a function of the clicked element (return [] for no menu).' },
        { name: 'onAction', type: '(id, target) => void', description: 'The chosen item and the element that was clicked.' },
        { name: 'aria-label', type: 'string', default: '"Actions"', description: 'Names the menu.' },
        { name: 'longPress', type: 'boolean', default: 'true', description: 'Open after a 500 ms touch press.' },
        { name: 'isDisabled', type: 'boolean', default: 'false', description: 'Keep the browser menu.' },
      ],
    },
    {
      component: 'ContextMenuItem',
      rows: [
        { name: 'id / label', type: 'string', description: 'Key and text.' },
        { name: 'icon / shortcut', type: 'ReactNode / string', description: 'Leading icon and a shortcut hint.' },
        { name: 'danger / isDisabled', type: 'boolean', description: 'Red item; unavailable item.' },
        { name: 'children', type: 'ContextMenuEntry[]', description: 'A submenu.' },
      ],
    },
  ],
  a11y: [
    'Every action in a context menu must also be reachable another way (a row menu button, a toolbar): the menu is a shortcut.',
    'Shift + F10 and the Menu key open it on the focused element; the menu is a HeroUI menu with arrow keys, typeahead and Esc.',
  ],
  demos: [
    { title: 'Files', Demo: FileList },
    {
      title: 'One menu for an area',
      description: 'A fixed list of items for a canvas or a card; right-click anywhere in it.',
      Demo: () => (
        <ContextMenu
          className="flex h-40 w-full max-w-md items-center justify-center rounded-2xl border-2 border-dashed border-separator text-sm text-muted"
          items={[
            { id: 'paste', label: 'Paste', shortcut: 'Ctrl+V' },
            { id: 'select-all', label: 'Select all', shortcut: 'Ctrl+A' },
            'separator',
            { id: 'grid', label: 'Show grid', isDisabled: true },
          ]}
          onAction={(id) => toast(id)}
        >
          <span tabIndex={0} className="rounded-md px-2 py-1 outline-none focus-visible:ring-2 focus-visible:ring-focus">
            Right-click the canvas
          </span>
        </ContextMenu>
      ),
    },
  ],
}

