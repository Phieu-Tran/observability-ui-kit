import { toast } from '@heroui/react'
import type { BlockDoc } from '../types'
import { CommandPalette, type CommandItem } from './component'

const ITEMS: CommandItem[] = [
  { id: 'p:dashboard', label: 'Dashboard', hint: 'Page' },
  { id: 'p:logs', label: 'Logs', hint: 'Page' },
  { id: 'p:traces', label: 'Traces', hint: 'Page' },
  { id: 'p:settings', label: 'Settings', hint: 'Page' },
  { id: 'u:mai', label: 'Mai Trần', hint: 'User', keywords: 'mai.tran@acme.io' },
  { id: 'u:duc', label: 'Duc Nguyen', hint: 'User', keywords: 'duc@acme.io' },
  { id: 's:checkout', label: 'checkout', hint: 'Service' },
  { id: 's:billing', label: 'billing', hint: 'Service' },
]

export const doc: BlockDoc = {
  slug: 'command-palette',
  name: 'CommandPalette',
  group: 'Page frame',
  description: 'Global search for an app header: a trigger with the Ctrl/⌘+K hint opens a dialog that filters pages and records as you type, ignoring accents and punctuation.',
  covers: ['shadcn Command / command menu', 'Tabler search', 'Tailwind Plus command palettes'],
  builtFrom: ['Modal', 'SearchField', 'ListBox', 'Kbd', 'Button'],
  props: [
    {
      component: 'CommandPalette',
      rows: [
        { name: 'items', type: '{ id; label; hint?; keywords? }[]', description: 'Everything searchable. `keywords` match but are not shown.' },
        { name: 'onSelect', type: '(item) => void', description: 'Called after the dialog closes: navigate, open a record.' },
        { name: 'title / placeholder / triggerLabel', type: 'string', description: 'Texts; the title also names the search field.' },
        { name: 'shortcut', type: 'string | false', default: '"k"', description: 'Ctrl/⌘ + this letter opens the dialog.' },
        { name: 'initialCount / limit', type: 'number', default: '12 / 30', description: 'Rows before typing / most rows for a query.' },
        { name: 'triggerAttributes', type: 'Record<`data-${string}`, string>', description: 'E.g. a `data-tour` hook for a Tour step.' },
        { name: 'emptyText', type: '(query) => ReactNode', description: 'Shown when nothing matches.' },
      ],
    },
  ],
  a11y: [
    'The trigger announces its shortcut with `aria-keyshortcuts`.',
    'A modal dialog with a heading; focus starts in the search field and returns to the trigger on close.',
    'Results are a listbox: arrow keys move, Enter chooses.',
  ],
  demos: [
    {
      title: 'Pages, people and services',
      description: 'In an app the default is Ctrl+K; this page already uses it for the kit search, so the demo listens to Ctrl+/. Try “mai”, “tran” or “acme.io”.',
      Demo: () => <CommandPalette shortcut="/" title="Search Acme Console" placeholder="Logs, Mai Tran, checkout…" items={ITEMS} onSelect={(i) => void toast(`Open ${i.label}`)} />,
    },
    {
      title: 'Without a shortcut',
      description: 'When the page already uses Ctrl+K, or the palette is one of several.',
      Demo: () => <CommandPalette shortcut={false} triggerLabel="Find a service…" title="Find a service" items={ITEMS.filter((i) => i.hint === 'Service')} onSelect={(i) => void toast(i.label)} />,
    },
  ],
}
