import { useState } from 'react'
import { Button } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { Steps, type StepItem } from './component'

const ITEMS: StepItem[] = [
  { title: 'Account', description: 'Email and password' },
  { title: 'Workspace', description: 'Name and region' },
  { title: 'Invite team', description: 'Optional' },
  { title: 'Done' },
]

function Wizard() {
  const [current, setCurrent] = useState(1)
  return (
    <div className="flex w-full flex-col gap-6">
      <Steps items={ITEMS} current={current} onChange={setCurrent} aria-label="Setup" />
      <div className="flex gap-2">
        <Button variant="secondary" isDisabled={current === 0} onPress={() => setCurrent((c) => c - 1)}>
          Back
        </Button>
        <Button isDisabled={current === ITEMS.length - 1} onPress={() => setCurrent((c) => c + 1)}>
          Next
        </Button>
      </div>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'steps',
  name: 'Steps',
  group: 'Data display',
  description: 'Shows where the user is in a sequence: horizontal or vertical, numbered, dot or segmented progress, with error state and clickable navigation.',
  covers: ['AntD Steps', 'Tabler steps', 'Tabler progress steps'],
  builtFrom: ['semantic tokens', 'tailwind-variants', '@gravity-ui/icons'],
  props: [
    {
      component: 'Steps',
      rows: [
        { name: 'items', type: 'StepItem[]', description: '{ title, description?, status?, icon?, disabled? }' },
        { name: 'current', type: 'number', description: 'Active step index.' },
        { name: 'orientation', type: '"horizontal" | "vertical"', default: '"horizontal"', description: 'Layout.' },
        { name: 'variant', type: '"default" | "dot" | "progress"', default: '"default"', description: 'Numbered markers, small dots, or a segmented bar.' },
        { name: 'size', type: '"sm" | "md"', default: '"md"', description: 'Marker size.' },
        { name: 'onChange', type: '(index) => void', description: 'Makes steps buttons.' },
      ],
    },
  ],
  a11y: ['Ordered list; the active step has aria-current="step".', 'Each step announces its status in words.', 'Clickable steps are real buttons with a visible focus ring.'],
  demos: [
    { title: 'Clickable wizard', Demo: Wizard },
    {
      title: 'Vertical with error',
      Demo: () => (
        <Steps
          orientation="vertical"
          current={2}
          items={[
            { title: 'Order placed', description: 'Dec 9, 09:12' },
            { title: 'Payment', description: 'Card ending 4242' },
            { title: 'Shipping', description: 'Address could not be verified', status: 'error' },
            { title: 'Delivered' },
          ]}
        />
      ),
    },
    { title: 'Dots, small', Demo: () => <Steps variant="dot" size="sm" current={2} items={ITEMS} /> },
    { title: 'Progress bar', Demo: () => <Steps variant="progress" current={1} items={ITEMS} /> },
  ],
}
