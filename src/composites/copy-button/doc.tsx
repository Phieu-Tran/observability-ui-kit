import type { CompositeDoc } from '../types'
import { CopyButton, CopyField } from './component'

export const doc: CompositeDoc = {
  slug: 'copy-button',
  name: 'CopyButton',
  group: 'Inputs & feedback',
  description:
    'Copy to clipboard with a confirmation: `CopyButton` (icon with tooltip, or with text) and `CopyField`, a read-only field with Copy and, for secrets, Show / Hide. `useCopy()` and `copyText()` for your own triggers; it falls back to the old copy command on http pages.',
  covers: ['Mantine CopyButton', 'AntD Typography copyable', 'Chakra Clipboard', 'API key / invite link field'],
  builtFrom: ['Button', 'Tooltip', 'TextField', 'InputGroup', 'Label', 'Description'],
  props: [
    {
      component: 'CopyButton',
      rows: [
        { name: 'value', type: 'string | () => string', description: 'What to copy; a function is read on press.' },
        { name: 'children', type: 'ReactNode', description: 'Visible text; leave out for an icon button with a tooltip.' },
        { name: 'label', type: 'string', default: '"Copy"', description: 'Name and tooltip of the icon button.' },
        { name: 'size / variant', type: 'Button props', default: '"sm" / "ghost"', description: 'Button look.' },
        { name: 'onCopy', type: '(text) => void', description: 'After a successful copy (a toast, analytics).' },
      ],
    },
    {
      component: 'CopyField',
      rows: [
        { name: 'value', type: 'string', description: 'The text shown and copied.' },
        { name: 'label / aria-label / description', type: 'ReactNode', description: 'Field label and help.' },
        { name: 'secret', type: 'boolean', default: 'false', description: 'Mask the value with a Show / Hide button; Copy still copies the real value.' },
        { name: 'revealEnd', type: 'number', default: '4', description: 'Characters left visible at the end of a masked value.' },
        { name: 'mono', type: 'boolean', default: 'true', description: 'Monospace text for keys, ids and commands.' },
      ],
    },
    {
      component: 'Helpers',
      rows: [
        { name: 'useCopy(timeout?)', type: '{ copied, copy(text) }', description: 'Copied state that resets after 1.6 s.' },
        { name: 'copyText(text)', type: 'Promise<boolean>', description: 'Clipboard API with a fallback.' },
      ],
    },
  ],
  a11y: ['Icon buttons have a name and a tooltip; "Copied" is announced through a status region.', 'Show / Hide is a toggle button (aria-pressed).'],
  demos: [
    {
      title: 'Buttons',
      Demo: () => (
        <div className="flex flex-wrap items-center gap-3">
          <CopyButton value="https://acme.dev/invite/7Hq2" label="Copy invite link" />
          <CopyButton value="npm install acme-sdk" variant="secondary">
            Copy command
          </CopyButton>
        </div>
      ),
    },
    {
      title: 'Fields',
      Demo: () => (
        <div className="flex max-w-md flex-col gap-4">
          <CopyField label="Webhook URL" value="https://hooks.acme.dev/in/9f2c1e7d" mono={false} />
          <CopyField label="Secret key" value="sk_live_51Hc9a2Lr8Qx0Pz7Ym3a1b2" secret description="Shown once. Store it somewhere safe." />
        </div>
      ),
    },
  ],
}
