// Demo data for the admin blocks (keys, webhooks, audit log, roles, notifications), shared by their docs and the demo app.
import { Bell, Comment, Envelope, Rocket, Smartphone, TriangleExclamation } from '@gravity-ui/icons'
import { Button } from '@heroui/react'
import type { ApiKey, ApiScope } from '../api-keys/component'
import type { AuditEntry } from '../audit-log/component'
import type { NotificationCenterItem } from '../notification-center/component'
import type { NotificationChannel, NotificationEventType } from '../notification-preferences/component'
import type { PermissionGroup, RoleColumn } from '../role-permissions/component'
import type { Webhook } from '../webhook-list/component'

const MIN = 60000
const DAY = 86400000
// Relative to now, so “4 min ago” stays true whenever the demo is opened.
const NOW = Date.now()

export const DEMO_SCOPES: ApiScope[] = [
  { id: 'read', label: 'Read data', description: 'Metrics, logs, dashboards' },
  { id: 'write', label: 'Write data', description: 'Send metrics and events' },
  { id: 'admin', label: 'Manage workspace', description: 'Members, billing, keys' },
]

export const DEMO_KEYS: ApiKey[] = [
  { id: 'k1', name: 'CI pipeline', prefix: 'acme_live_7f3a', scopes: ['read', 'write'], created: new Date(NOW - 40 * DAY), lastUsed: new Date(NOW - 12 * 60000), expires: new Date(NOW + 9 * DAY) },
  { id: 'k2', name: 'Grafana bridge', prefix: 'acme_live_19c0', scopes: ['read'], created: new Date(NOW - 120 * DAY), lastUsed: new Date(NOW - 3 * 3600000) },
]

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

export const DEMO_AUDIT: AuditEntry[] = [
  { id: 'a1', at: new Date(NOW - 8 * MIN), actor: { name: 'Mai Tran', detail: 'mai@acme.io', initials: 'MT' }, action: 'member.role_changed', summary: 'changed the role of', target: 'Duc Nguyen', ip: '113.161.42.8', location: 'Ho Chi Minh City', changes: [{ field: 'role', from: 'Viewer', to: 'Admin' }] },
  { id: 'a2', at: new Date(NOW - 42 * MIN), actor: { name: 'ci-pipeline', detail: 'API key', initials: 'CI' }, action: 'deploy.created', summary: 'deployed', target: 'checkout v2.4.0', ip: '34.90.12.4' },
  { id: 'a3', at: new Date(NOW - 3 * 60 * MIN), actor: { name: 'Linh Pham', detail: 'linh@acme.io', initials: 'LP' }, action: 'key.created', summary: 'created the API key', target: 'Grafana bridge', severity: 'warning', ip: '27.72.9.130', location: 'Hanoi', changes: [{ field: 'scopes', to: 'read' }, { field: 'expires', to: '90 days' }] },
  { id: 'a4', at: new Date(NOW - 26 * 60 * MIN), actor: { name: 'Huy Le', detail: 'huy@acme.io', initials: 'HL' }, action: 'auth.mfa_disabled', summary: 'turned off two-step verification', severity: 'danger', ip: '171.244.3.20', location: 'Da Nang' },
  { id: 'a5', at: new Date(NOW - 27 * 60 * MIN), actor: { name: 'Mai Tran', detail: 'mai@acme.io', initials: 'MT' }, action: 'billing.plan_changed', summary: 'changed the plan of', target: 'Acme workspace', ip: '113.161.42.8', changes: [{ field: 'plan', from: 'Team', to: 'Business' }, { field: 'seats', from: '25', to: '40' }] },
  { id: 'a6', at: new Date(NOW - 50 * 60 * MIN), actor: { name: 'An Garcia', detail: 'an@acme.io', initials: 'AG' }, action: 'dashboard.deleted', summary: 'deleted the dashboard', target: 'Old checkout funnel', ip: '88.12.4.77', location: 'Madrid' },
]

export const DEMO_PERMISSION_GROUPS: PermissionGroup[] = [
  { id: 'dash', label: 'Dashboards', permissions: [{ id: 'dash.view', label: 'View dashboards' }, { id: 'dash.edit', label: 'Create and edit' }, { id: 'dash.delete', label: 'Delete', description: 'Also removes their alerts' }] },
  { id: 'alerts', label: 'Alerts', permissions: [{ id: 'alerts.ack', label: 'Acknowledge' }, { id: 'alerts.rules', label: 'Edit alert rules' }] },
  { id: 'admin', label: 'Workspace', permissions: [{ id: 'members.invite', label: 'Invite members' }, { id: 'billing.manage', label: 'Manage billing' }, { id: 'keys.manage', label: 'Manage API keys' }] },
]

export const DEMO_ROLES: RoleColumn[] = [
  { id: 'owner', label: 'Owner', locked: true, members: 1 },
  { id: 'admin', label: 'Admin', members: 4 },
  { id: 'editor', label: 'Editor', members: 18 },
  { id: 'viewer', label: 'Viewer', members: 25 },
]

export const DEMO_GRANTS: Record<string, string[]> = {
  admin: ['dash.view', 'dash.edit', 'dash.delete', 'alerts.ack', 'alerts.rules', 'members.invite', 'keys.manage'],
  editor: ['dash.view', 'dash.edit', 'alerts.ack'],
  viewer: ['dash.view'],
}

export const DEMO_PREF_EVENTS: NotificationEventType[] = [
  { id: 'mention', label: 'Someone mentions you', category: 'Activity' },
  { id: 'assigned', label: 'You are assigned', category: 'Activity' },
  { id: 'comment', label: 'New comment on your work', category: 'Activity' },
  { id: 'alert', label: 'An alert fires', description: 'For services you own', category: 'Operations' },
  { id: 'deploy', label: 'A deploy fails', category: 'Operations' },
  { id: 'login', label: 'New sign-in to your account', category: 'Security' },
]

export const DEMO_CHANNELS: NotificationChannel[] = [
  { id: 'inapp', label: 'In-app', icon: <Bell /> },
  { id: 'email', label: 'Email', icon: <Envelope /> },
  { id: 'push', label: 'Push', icon: <Smartphone /> },
  { id: 'slack', label: 'Slack', icon: <Comment /> },
]

export const DEMO_PREFS: Record<string, string[]> = {
  mention: ['inapp', 'email', 'push'],
  assigned: ['inapp', 'email'],
  comment: ['inapp'],
  alert: ['inapp', 'push', 'slack'],
  deploy: ['inapp', 'slack'],
  login: ['inapp', 'email'],
}

export const demoNotifications = (now = Date.now()): NotificationCenterItem[] => [
  { id: 'n1', title: 'Mai Tran mentioned you in “Checkout redesign”', body: '@you can you check the empty state copy before Friday?', at: new Date(now - 6 * MIN), unread: true, kind: 'mentions', actor: { name: 'Mai Tran', initials: 'MT' } },
  { id: 'n2', title: 'checkout-api p95 latency above 800 ms', body: 'Fired 12 min ago in eu-west-1', at: new Date(now - 12 * MIN), unread: true, icon: <TriangleExclamation />, actions: <Button size="sm" variant="secondary">Acknowledge</Button> },
  { id: 'n3', title: 'Duc Nguyen assigned you “Fix CSV export quotes”', at: new Date(now - 3 * 60 * MIN), unread: true, kind: 'assigned', actor: { name: 'Duc Nguyen', initials: 'DN' } },
  { id: 'n4', title: 'Deploy of web v4.2.1 finished', at: new Date(now - 26 * 60 * MIN), icon: <Rocket /> },
  { id: 'n5', title: 'Linh Pham replied to your comment', body: 'Agreed, let’s keep the old flow behind a flag.', at: new Date(now - 30 * 60 * MIN), kind: 'mentions', actor: { name: 'Linh Pham', initials: 'LP' } },
  { id: 'n6', title: 'Your trial ends in 3 days', at: new Date(now - 4 * 24 * 60 * MIN) },
]
