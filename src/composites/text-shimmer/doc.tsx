import { Spinner } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { TextShimmer } from './component'

export const doc: CompositeDoc = {
  slug: 'text-shimmer',
  name: 'TextShimmer',
  group: 'Inputs & feedback',
  description: 'Text with a light band sweeping across it for in-progress states: "Generating report…", "Waiting for new log lines…". Plain muted text with reduced motion.',
  covers: ['AI "thinking" text', 'shimmer loading labels'],
  builtFrom: ['text tokens (muted → foreground)', 'CSS background-clip'],
  props: [
    {
      component: 'TextShimmer',
      rows: [
        { name: 'children', type: 'ReactNode', description: 'The text.' },
        { name: 'duration', type: 'number', default: '2', description: 'Seconds per sweep.' },
        { name: 'block', type: 'boolean', default: 'false', description: 'A <p> instead of a <span>.' },
      ],
    },
  ],
  a11y: ['Just text: put aria-busy on the region that is loading, or pair it with a live region.', 'Animation is removed with prefers-reduced-motion.'],
  demos: [
    {
      title: 'States',
      Demo: () => (
        <div className="flex flex-col gap-3 text-sm">
          <TextShimmer>Waiting for new log lines…</TextShimmer>
          <span className="flex items-center gap-2">
            <Spinner size="sm" />
            <TextShimmer duration={1.5}>Generating the incident report</TextShimmer>
          </span>
          <TextShimmer block className="text-2xl font-semibold">
            Thinking…
          </TextShimmer>
        </div>
      ),
    },
    {
      title: 'Slow sweep',
      Demo: () => <TextShimmer duration={4}>Indexing 2.4 M spans from the last 24 hours</TextShimmer>,
    },
  ],
}
