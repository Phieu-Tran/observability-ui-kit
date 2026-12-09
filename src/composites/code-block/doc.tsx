import type { CompositeDoc } from '../types'
import { CodeBlock } from './component'

const SNIPPET = `import { Button } from '@heroui/react'

export function Save() {
  return <Button onPress={save}>Save</Button>
}`

export const doc: CompositeDoc = {
  slug: 'code-block',
  name: 'CodeBlock',
  group: 'Inputs & feedback',
  description: 'Read-only code with a copy button, optional header with title and language, line numbers and highlighted lines; scrolls horizontally with shadows.',
  covers: ['Tabler code block', 'AntD Typography code/copyable'],
  builtFrom: ['Button', 'Tooltip', 'ScrollShadow'],
  props: [
    {
      component: 'CodeBlock',
      rows: [
        { name: 'code', type: 'string', description: 'Source text.' },
        { name: 'title / language', type: 'string', description: 'Header bar content.' },
        { name: 'showLineNumbers', type: 'boolean', default: 'false', description: 'Gutter with numbers (not copied, not read).' },
        { name: 'highlight', type: 'number[]', description: '1-based lines to tint.' },
        { name: 'maxHeight', type: 'number', default: '480', description: 'Scroll after this height.' },
      ],
    },
  ],
  a11y: ['The scroll area is focusable so keyboard users can scroll it.', 'Line numbers are aria-hidden and not selectable.'],
  demos: [
    { title: 'Plain', Demo: () => <CodeBlock code="npm install @heroui/react @heroui/styles" className="w-full" /> },
    { title: 'Header, line numbers, highlight', Demo: () => <CodeBlock title="Save.tsx" language="tsx" code={SNIPPET} showLineNumbers highlight={[4]} className="w-full" /> },
  ],
}
