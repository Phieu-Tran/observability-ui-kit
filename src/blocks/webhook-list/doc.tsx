import { useState } from 'react'
import { toast } from '@heroui/react'
import type { BlockDoc } from '../types'
import { WebhookList, type Webhook } from './component'

const MIN = 60000
const NOW = new Date(2026, 11, 12, 10).getTime()
export const DEMO_EVENTS = ['invoice.paid', 'invoice.failed', 'member.added', 'member.removed', 'alert.fired', 'alert.resolved', 'deploy.finished']
export const DEMO_HOOKS: Webhook[] = [
  {
    id: 'w1',
    url: 'https://billing.acme.dev/hooks/acme',
    events: ['invoice.paid', 'invoice.failed'],
    enabled: true,
    secret: 'whsec_9f2c1e7d4b8a6f30',
    deliveries: [
      { id: 'd1', event: 'invoice.paid', status: 200, at: new Date(NOW - 4 * MIN), duration: 182, payload: { id: 'evt_1', type: 'invoice.paid', data: { invoice: 'in_7Hq2', amount: 4900, currency: 'usd' } } },
      { id: 'd2', event: 'invoice.failed', status: 200, at: new Date(NOW - 95 * MIN), duration: 240, payload: { id: 'evt_0', type: 'invoice.failed', data: { invoice: 'in_7Hp9', reason: 'card_declined' } } },
    ],
  },
  {
    id: 'w2',
    url: 'https://hooks.slack-relay.dev/T01/alerts',
    events: ['alert.fired', 'alert.resolved'],
    enabled: true,
    secret: 'whsec_51aa07e3cc9d1b42',
    deliveries: [{ id: 'd3', event: 'alert.fired', status: 503, at: new Date(NOW - 2 * MIN), duration: 10012 }],
  },
]

function Demo() {
  const [hooks, setHooks] = useState(DEMO_HOOKS)
  return (
    <WebhookList
      webhooks={hooks}
      eventTypes={DEMO_EVENTS}
      onCreate={({ url, events }) => setHooks((h) => [...h, { id: String(Date.now()), url, events, enabled: true, secret: `whsec_${Math.random().toString(16).slice(2, 18)}` }])}
      onToggle={(id, enabled) => setHooks((h) => h.map((w) => (w.id === id ? { ...w, enabled } : w)))}
      onDelete={(id) => setHooks((h) => h.filter((w) => w.id !== id))}
      onTest={async (id) => {
        await new Promise((r) => setTimeout(r, 600))
        setHooks((h) => h.map((w) => (w.id === id ? { ...w, deliveries: [{ id: String(Date.now()), event: 'ping', status: 200, at: new Date(), duration: 120, payload: { type: 'ping' } }, ...(w.deliveries ?? [])] } : w)))
        toast.success('Test event sent')
      }}
    />
  )
}

export const doc: BlockDoc = {
  slug: 'webhook-list',
  name: 'WebhookList',
  group: 'Forms',
  description: 'Webhook endpoints: URL, subscribed events, on / off, a failing state from the last delivery, the signing secret (masked, copyable), recent deliveries with their JSON payloads, and Send test.',
  covers: ['Stripe / GitHub / Clerk webhook settings', 'Svix endpoints'],
  builtFrom: ['Switch', 'Disclosure', 'Modal', 'Chip', 'TagsInput', 'CopyField', 'JsonViewer', 'StatusDot', 'Popconfirm'],
  props: [
    {
      component: 'WebhookList',
      rows: [
        { name: 'webhooks', type: '{ id, url, events, enabled, secret, deliveries? }[]', description: 'Deliveries newest first: { event, status, at, duration?, payload? }.' },
        { name: 'eventTypes', type: 'string[]', description: 'Events people can subscribe to.' },
        { name: 'onCreate / onToggle / onDelete', type: 'callbacks', description: 'Add (https only), switch on / off, delete after a confirmation.' },
        { name: 'onTest', type: '(id) => Promise', description: 'Shows Send test.' },
      ],
    },
  ],
  a11y: ['Each switch and button names its endpoint; status is a word, not only a colour.', 'Deliveries are disclosures; payloads use the JsonViewer tree.'],
  demos: [
    { title: 'Endpoints', Demo: Demo },
    { title: 'No endpoints', Demo: () => <WebhookList webhooks={[]} eventTypes={DEMO_EVENTS} onCreate={() => {}} onToggle={() => {}} onDelete={() => {}} /> },
  ],
}
