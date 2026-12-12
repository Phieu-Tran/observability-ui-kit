import type { BlockDoc } from '../types'
import { AuditLog, type AuditEntry } from './component'

const MIN = 60000
const NOW = new Date(2026, 11, 12, 10, 30).getTime()
export const DEMO_AUDIT: AuditEntry[] = [
  { id: 'a1', at: new Date(NOW - 8 * MIN), actor: { name: 'Mai Tran', detail: 'mai@acme.io', initials: 'MT' }, action: 'member.role_changed', summary: 'changed the role of', target: 'Duc Nguyen', ip: '113.161.42.8', location: 'Ho Chi Minh City', changes: [{ field: 'role', from: 'Viewer', to: 'Admin' }] },
  { id: 'a2', at: new Date(NOW - 42 * MIN), actor: { name: 'ci-pipeline', detail: 'API key', initials: 'CI' }, action: 'deploy.created', summary: 'deployed', target: 'checkout v2.4.0', ip: '34.90.12.4' },
  { id: 'a3', at: new Date(NOW - 3 * 60 * MIN), actor: { name: 'Linh Pham', detail: 'linh@acme.io', initials: 'LP' }, action: 'key.created', summary: 'created the API key', target: 'Grafana bridge', severity: 'warning', ip: '27.72.9.130', location: 'Hanoi', changes: [{ field: 'scopes', to: 'read' }, { field: 'expires', to: '90 days' }] },
  { id: 'a4', at: new Date(NOW - 26 * 60 * MIN), actor: { name: 'Huy Le', detail: 'huy@acme.io', initials: 'HL' }, action: 'auth.mfa_disabled', summary: 'turned off two-step verification', severity: 'danger', ip: '171.244.3.20', location: 'Da Nang' },
  { id: 'a5', at: new Date(NOW - 27 * 60 * MIN), actor: { name: 'Mai Tran', detail: 'mai@acme.io', initials: 'MT' }, action: 'billing.plan_changed', summary: 'changed the plan of', target: 'Acme workspace', ip: '113.161.42.8', changes: [{ field: 'plan', from: 'Team', to: 'Business' }, { field: 'seats', from: '25', to: '40' }] },
  { id: 'a6', at: new Date(NOW - 50 * 60 * MIN), actor: { name: 'An Garcia', detail: 'an@acme.io', initials: 'AG' }, action: 'dashboard.deleted', summary: 'deleted the dashboard', target: 'Old checkout funnel', ip: '88.12.4.77', location: 'Madrid' },
]

export const doc: BlockDoc = {
  slug: 'audit-log',
  name: 'AuditLog',
  group: 'Data',
  description: 'Who did what, when and from where: entries grouped by day with the actor, the action as a sentence, IP and place, security-relevant actions marked, changed fields before → after, a search and an action filter, and CSV export.',
  covers: ['GitHub / Vercel / Stripe audit log', 'Clerk / WorkOS audit events', 'admin activity history'],
  builtFrom: ['Avatar', 'Chip', 'Disclosure', 'SearchField', 'Select', 'Button'],
  props: [
    {
      component: 'AuditLog',
      rows: [
        { name: 'entries', type: '{ id, at, actor, action, summary, target?, severity?, ip?, location?, changes? }[]', description: 'Newest first; action is "category.verb", used by the filter.' },
        { name: 'groupByDay / filters / exportable', type: 'boolean', default: 'true / true / false', description: 'Day headings, search and action filter, Export CSV.' },
        { name: 'footer', type: 'ReactNode', description: 'Load more or an InfiniteScroll under the list.' },
      ],
    },
  ],
  a11y: ['Days are labelled sections; each entry reads as a sentence with its time in a <time> element.', 'Entries with changes are disclosures that open a table of field, before and after.'],
  demos: [
    { title: 'Workspace log', Demo: () => <AuditLog entries={DEMO_AUDIT} exportable /> },
    { title: 'Without filters or days', Demo: () => <AuditLog entries={DEMO_AUDIT.slice(0, 3)} filters={false} groupByDay={false} /> },
  ],
}
