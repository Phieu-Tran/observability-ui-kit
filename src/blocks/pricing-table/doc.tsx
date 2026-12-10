import { useState } from 'react'
import { toast } from '@heroui/react'
import type { BlockDoc } from '../types'
import { PricingTable, type PricingPlan } from './component'

const PLANS: PricingPlan[] = [
  { id: 'starter', name: 'Starter', monthly: 0, description: 'For side projects', features: ['3 dashboards', '7-day log retention', 'Community support'] },
  { id: 'team', name: 'Team', monthly: 49, description: 'For growing teams', features: ['Unlimited dashboards', '30-day retention', 'Alerting & on-call', 'SSO'], popular: true },
  { id: 'business', name: 'Business', monthly: 199, description: 'For scale and compliance', features: ['Everything in Team', '400-day retention', 'Audit log', 'Priority support'] },
]

function Marketing() {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('yearly')
  return (
    <PricingTable
      plans={PLANS}
      billing={billing}
      onBillingChange={setBilling}
      onChoose={(id) => void toast(`Checkout: ${id}, ${billing}`)}
      compare={[
        { feature: 'Dashboards', values: ['3', 'Unlimited', 'Unlimited'] },
        { feature: 'Log retention', values: ['7 days', '30 days', '400 days'] },
        { feature: 'Alerting and on-call', values: [false, true, true] },
        { feature: 'Audit log', values: [false, false, true] },
      ]}
    />
  )
}

function Billing() {
  const [current, setCurrent] = useState('team')
  return (
    <PricingTable
      heading="Plans"
      plans={PLANS}
      billing="yearly"
      currentPlanId={current}
      ctaLabel={(p, isCurrent) => (isCurrent ? 'Current plan' : `Switch to ${p.name}`)}
      onChoose={(id) => {
        setCurrent(id)
        toast.success(`Plan changed to ${PLANS.find((p) => p.id === id)?.name}`)
      }}
    />
  )
}

export const doc: BlockDoc = {
  slug: 'pricing-table',
  name: 'PricingTable',
  group: 'Commerce',
  description: 'Plans side by side: price for the chosen billing period, what each includes, the popular plan ribboned and outlined, a button per plan (disabled on the current one), a monthly / yearly switch with the saving, and an optional comparison table.',
  covers: ['Tailwind Plus pricing sections', 'Tabler pricing cards and table', 'HeroUI Pro pricing'],
  builtFrom: ['Card', 'Switch', 'Ribbon', 'Table', 'Button', 'Chip'],
  props: [
    {
      component: 'PricingTable',
      rows: [
        { name: 'plans', type: 'PricingPlan[]', description: '`{ id, name, description?, monthly, yearly?, features, popular? }`; prices per unit per month.' },
        { name: 'billing / onBillingChange', type: '"monthly" | "yearly" / (b) => void', description: 'The switch shows only with onBillingChange.' },
        { name: 'yearlyDiscount', type: 'number', default: '0.2', description: 'Used when a plan has no `yearly` price; shown as "save 20%".' },
        { name: 'currentPlanId / onChoose / ctaLabel', type: 'string / (id) => void / (plan, isCurrent) => string', description: 'In-app plan picker vs marketing checkout.' },
        { name: 'compare', type: '{ feature; values: (boolean | string)[] }[]', description: 'Comparison table; ticks and dashes are read as "Included" / "Not included".' },
        { name: 'unit / currency / locale', type: 'string', default: '"/ seat / month" / "USD" / page locale', description: 'Price formatting (locale from KitI18nProvider, else the browser).' },
        { name: 'heading / popularLabel', type: 'ReactNode / string', default: 'popularLabel: "Most popular"', description: 'Section heading beside the switch; ribbon text.' },
      ],
    },
  ],
  a11y: ['Each plan’s feature list is named ("Team includes"); comparison ticks have text for screen readers.', 'The current plan’s button is disabled and says "Current plan", not only greyed out.'],
  demos: [
    { title: 'Marketing page with comparison', Demo: Marketing },
    { title: 'In-app plan picker', description: 'The current plan is marked; the others switch.', Demo: Billing },
  ],
}
