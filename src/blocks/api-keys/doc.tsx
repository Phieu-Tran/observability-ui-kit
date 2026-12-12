import { useState } from 'react'
import { toast } from '@heroui/react'
import type { BlockDoc } from '../types'
import { ApiKeys, type ApiKey, type ApiScope } from './component'

const DAY = 86400000
const NOW = new Date(2026, 11, 12, 10).getTime()
export const DEMO_SCOPES: ApiScope[] = [
  { id: 'read', label: 'Read data', description: 'Metrics, logs, dashboards' },
  { id: 'write', label: 'Write data', description: 'Send metrics and events' },
  { id: 'admin', label: 'Manage workspace', description: 'Members, billing, keys' },
]
export const DEMO_KEYS: ApiKey[] = [
  { id: 'k1', name: 'CI pipeline', prefix: 'acme_live_7f3a', scopes: ['read', 'write'], created: new Date(NOW - 40 * DAY), lastUsed: new Date(NOW - 12 * 60000), expires: new Date(NOW + 9 * DAY) },
  { id: 'k2', name: 'Grafana bridge', prefix: 'acme_live_19c0', scopes: ['read'], created: new Date(NOW - 120 * DAY), lastUsed: new Date(NOW - 3 * 3600000) },
]

function Demo() {
  const [keys, setKeys] = useState(DEMO_KEYS)
  return (
    <ApiKeys
      keys={keys}
      scopes={DEMO_SCOPES}
      onCreate={async ({ name, scopes, expiresInDays }) => {
        const secret = `acme_live_${Array.from({ length: 32 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('')}`
        await new Promise((r) => setTimeout(r, 400))
        setKeys((k) => [...k, { id: String(Date.now()), name, prefix: secret.slice(0, 14), scopes, created: new Date(), expires: expiresInDays ? new Date(Date.now() + expiresInDays * DAY) : undefined }])
        return { secret }
      }}
      onRevoke={(id) => {
        setKeys((k) => k.filter((x) => x.id !== id))
        toast('Key revoked')
      }}
    />
  )
}

export const doc: BlockDoc = {
  slug: 'api-keys',
  name: 'ApiKeys',
  group: 'Forms',
  description: 'The API keys page every SaaS has: keys with their scopes, last use and expiry (soon-to-expire in amber), a Create dialog with name, permissions and expiry, the secret shown once with Copy, and Revoke behind a confirmation.',
  covers: ['Stripe / OpenAI / GitHub API key pages', 'Vercel tokens'],
  builtFrom: ['Modal', 'CheckboxGroup', 'Select', 'Alert', 'Chip', 'CopyField', 'Popconfirm'],
  props: [
    {
      component: 'ApiKeys',
      rows: [
        { name: 'keys', type: '{ id, name, prefix, scopes, created, lastUsed?, expires? }[]', description: 'Never the full secret: only a prefix.' },
        { name: 'scopes', type: '{ id, label, description? }[]', description: 'Permissions to choose from.' },
        { name: 'onCreate', type: '({ name, scopes, expiresInDays }) => Promise<{ secret }>', description: 'Create on the server; the secret is shown once. Throw to show an error.' },
        { name: 'onRevoke', type: '(id) => void', description: 'After the confirmation.' },
        { name: 'expiryOptions', type: '(number | null)[]', default: '[30, 90, 365, null]', description: 'Days; null is never.' },
      ],
    },
  ],
  a11y: ['Revoke buttons are named after the key; the dialog explains the secret is shown once with an Alert.', 'Scopes are a labelled checkbox group; Create stays disabled until a name and a scope are chosen.'],
  demos: [
    { title: 'Keys with create and revoke', Demo: Demo },
    { title: 'Empty', Demo: () => <ApiKeys keys={[]} scopes={DEMO_SCOPES} onCreate={async () => ({ secret: 'acme_test_0000' })} onRevoke={() => {}} /> },
  ],
}
