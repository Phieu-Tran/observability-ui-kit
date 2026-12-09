import { Avatar, Badge } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { StatusDot, type StatusKind } from './component'

const ALL: StatusKind[] = ['online', 'offline', 'busy', 'away', 'running', 'stopped', 'pending', 'error', 'success', 'warning', 'info']

export const doc: CompositeDoc = {
  slug: 'status-dot',
  name: 'StatusDot',
  group: 'Data display',
  description: 'A colored dot with a label for live states: presence, job state, health. Running and pending pulse unless reduced motion is on.',
  covers: ['Tabler status', 'Tabler status dot', 'AntD Badge (status)'],
  builtFrom: ['semantic tokens', 'tailwind-variants'],
  props: [
    {
      component: 'StatusDot',
      rows: [
        { name: 'status', type: ALL.map((s) => `"${s}"`).join(' | '), description: 'State; sets color and default label.' },
        { name: 'label', type: 'ReactNode | null', description: 'Custom text; null shows the dot only.' },
        { name: 'pulse', type: 'boolean', description: 'Animated ring (default on for running/pending).' },
        { name: 'size', type: '"sm" | "md" | "lg"', default: '"md"', description: 'Dot and text size.' },
        { name: 'variant', type: '"plain" | "badge"', default: '"plain"', description: 'Badge = outlined pill for tables.' },
      ],
    },
  ],
  a11y: ['Always has a text label (visible or aria-label), so color is not the only signal.', 'The pulse is hidden under prefers-reduced-motion.'],
  demos: [
    {
      title: 'All states',
      Demo: () => (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ALL.map((s) => (
            <StatusDot key={s} status={s} />
          ))}
        </div>
      ),
    },
    {
      title: 'Sizes and custom labels',
      Demo: () => (
        <div className="flex flex-wrap items-center gap-6">
          <StatusDot status="running" size="sm" label="3 workers" />
          <StatusDot status="error" label="Build failed" />
          <StatusDot status="online" size="lg" label="Mai is online" />
        </div>
      ),
    },
    {
      title: 'Badge variant (tables)',
      Demo: () => (
        <div className="flex flex-wrap gap-2">
          <StatusDot status="success" label="ok" size="sm" variant="badge" />
          <StatusDot status="error" label="error" size="sm" variant="badge" />
          <StatusDot status="warning" label="degraded" size="sm" variant="badge" />
          <StatusDot status="pending" label="invited" size="sm" variant="badge" />
          <StatusDot status="offline" label="suspended" size="sm" variant="badge" />
        </div>
      ),
    },
    {
      title: 'On an avatar',
      Demo: () => (
        <Badge.Anchor>
          <Avatar aria-label="Mai Tran, online">
            <Avatar.Fallback>MT</Avatar.Fallback>
          </Avatar>
          <Badge color="success" placement="bottom-right" size="sm" />
        </Badge.Anchor>
      ),
    },
  ],
}
