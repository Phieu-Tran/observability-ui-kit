import { toast } from '@heroui/react'
import type { BlockDoc } from '../types'
import { PlanUsage } from './component'

export const doc: BlockDoc = {
  slug: 'plan-usage',
  name: 'PlanUsage',
  group: 'Commerce',
  description: 'The current plan with its price, status and next invoice, and a meter for each limit that turns to a warning near it and to danger at it, with a plain-text note of what is near the limit.',
  covers: ['Tailwind Plus billing / usage', 'Tabler plan card', 'Stripe-style usage meters'],
  builtFrom: ['Card', 'Meter', 'Chip', 'Button'],
  props: [
    {
      component: 'PlanUsage',
      rows: [
        { name: 'plan', type: '{ name; price?; status? }', description: 'Status: active, trial, past due, cancelled (shown as a chip).' },
        { name: 'nextInvoice', type: 'ReactNode', description: 'Formatted amount and date.' },
        { name: 'usage', type: '{ id; label; value; max; unit? }[]', description: 'One meter per limit.' },
        { name: 'warnAt', type: 'number', default: '0.8', description: 'Fraction of the limit that turns a meter to warning.' },
        { name: 'onUpgrade / onManage / upgradeLabel', type: '() => void / string', default: 'upgradeLabel: "Upgrade"', description: 'Buttons under the plan.' },
      ],
    },
  ],
  a11y: ['Meters read their value as text ("812 GB of 1,000 GB"); being near a limit is also written out, not only colored.'],
  demos: [
    {
      title: 'Team plan, one limit close',
      Demo: () => (
        <PlanUsage
          plan={{ name: 'Team', price: '$39 / seat / month, billed yearly', status: 'active' }}
          nextInvoice="$4,820.00 on Jan 1, 2027"
          usage={[
            { id: 'seats', label: 'Seats', value: 48, max: 60 },
            { id: 'logs', label: 'Logs', value: 812, max: 1000, unit: 'GB' },
            { id: 'dash', label: 'Dashboards', value: 31, max: 50 },
          ]}
          onUpgrade={() => void toast('Upgrade')}
          onManage={() => void toast('Manage plan')}
        />
      ),
    },
    {
      title: 'Trial at the limit',
      Demo: () => (
        <PlanUsage
          plan={{ name: 'Starter', status: 'trial' }}
          nextInvoice="Trial ends in 3 days"
          usage={[
            { id: 'dash', label: 'Dashboards', value: 3, max: 3 },
            { id: 'logs', label: 'Logs', value: 4.2, max: 10, unit: 'GB' },
          ]}
          upgradeLabel="Choose a plan"
          onUpgrade={() => void toast('Pricing')}
        />
      ),
    },
  ],
}
