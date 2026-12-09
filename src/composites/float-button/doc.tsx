import { useRef } from 'react'
import { toast } from '@heroui/react'
import { Comment, Pencil, Plus } from '@gravity-ui/icons'
import type { CompositeDoc } from '../types'
import { BackTop, FloatButton, FloatButtonGroup } from './component'

function InFrame() {
  return (
    <div className="relative h-56 w-full rounded-xl border border-separator bg-surface">
      <FloatButtonGroup strategy="absolute">
        <FloatButton icon={<Comment />} label="Messages" variant="secondary" badge={4} onPress={() => toast('Open messages')} />
        <FloatButton icon={<Plus />} label="Create" onPress={() => toast('Create item')} />
      </FloatButtonGroup>
    </div>
  )
}

function ScrollArea() {
  const ref = useRef<HTMLDivElement>(null)
  return (
    <div className="relative w-full">
      <div ref={ref} tabIndex={0} role="region" aria-label="Scrollable rows" className="h-56 overflow-auto rounded-xl border border-separator p-4 outline-none focus-visible:ring-2 focus-visible:ring-focus" data-testid="backtop-area">
        {Array.from({ length: 30 }, (_, i) => (
          <p key={i} className="text-sm text-muted">
            Row {i + 1} — scroll down to reveal the button.
          </p>
        ))}
      </div>
      <FloatButtonGroup strategy="absolute">
        <BackTop threshold={80} target={() => ref.current} />
      </FloatButtonGroup>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'float-button',
  name: 'FloatButton / BackTop',
  group: 'Layout',
  description: 'Floating round actions with tooltip and badge, grouped in a corner, plus a back-to-top button that appears after scrolling.',
  covers: ['AntD FloatButton', 'AntD FloatButton.Group', 'AntD BackTop'],
  builtFrom: ['Button', 'Tooltip', 'Badge'],
  props: [
    {
      component: 'FloatButton',
      rows: [
        { name: 'icon', type: 'ReactNode', description: 'Icon inside the button.' },
        { name: 'label', type: 'string', description: 'Accessible name and tooltip text.' },
        { name: 'variant', type: '"primary" | "secondary" | "tertiary"', default: '"primary"', description: 'HeroUI button variant.' },
        { name: 'badge', type: 'number | true', description: 'Count or dot.' },
        { name: 'onPress', type: '() => void', description: 'Action.' },
      ],
    },
    {
      component: 'FloatButtonGroup',
      rows: [
        { name: 'placement', type: '"bottom-right" | "bottom-left" | "top-right" | "top-left"', default: '"bottom-right"', description: 'Corner (logical, flips in RTL).' },
        { name: 'strategy', type: '"fixed" | "absolute"', default: '"fixed"', description: 'Viewport or nearest positioned parent.' },
        { name: 'direction', type: '"column" | "row"', default: '"column"', description: 'Stack direction.' },
      ],
    },
    {
      component: 'BackTop',
      rows: [
        { name: 'threshold', type: 'number', default: '300', description: 'Scroll distance before it appears.' },
        { name: 'target', type: '() => HTMLElement | null', description: 'Scroll container (default window).' },
      ],
    },
  ],
  a11y: ['Icon-only buttons always carry an aria-label; the tooltip repeats it for pointer users.'],
  demos: [
    { title: 'Group with badge', Demo: InFrame },
    { title: 'Back to top', description: 'Scroll inside the box.', Demo: ScrollArea },
    { title: 'Single button', Demo: () => <FloatButton icon={<Pencil />} label="Edit" /> },
  ],
}
