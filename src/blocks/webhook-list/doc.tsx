import { useState } from 'react'
import { toast } from '@heroui/react'
import type { BlockDoc } from '../types'
import { DEMO_EVENTS, DEMO_HOOKS } from '../_demo/admin'
import { WebhookList } from './component'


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
