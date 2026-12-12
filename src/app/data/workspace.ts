import type { TaskReminder, TaskRepeat, TaskTimeBlock } from '../../blocks/task-properties/component'
import { users } from './people'
import { ago, pick, rng } from './seed'

export interface Notification {
  id: string
  title: string
  body: string
  time: Date
  unread: boolean
  kind: 'alert' | 'mention' | 'deploy' | 'billing'
}

export const notifications: Notification[] = [
  { id: 'n1', kind: 'alert', title: 'Billing unavailable', body: 'Critical alert fired on billing', time: ago(7), unread: true },
  { id: 'n2', kind: 'mention', title: 'Duc mentioned you', body: '“@Mai can you review the checkout fix?”', time: ago(25), unread: true },
  { id: 'n3', kind: 'deploy', title: 'checkout v2.14.0 deployed', body: 'Rolled out to production by CI #9812', time: ago(92), unread: true },
  { id: 'n4', kind: 'billing', title: 'Invoice INV-2026-012 paid', body: '$4,820.00 charged to Visa •• 4242', time: ago(60 * 26), unread: false },
]

export interface Activity {
  id: string
  who: string
  initials: string
  action: string
  target: string
  time: Date
  kind: 'deploy' | 'comment' | 'incident' | 'user' | 'config'
}

export const activity: Activity[] = [
  { id: 'e1', who: 'CI', initials: 'CI', action: 'deployed', target: 'checkout v2.14.0', time: ago(92), kind: 'deploy' },
  { id: 'e2', who: 'Duc Nguyen', initials: 'DN', action: 'commented on', target: 'INC-212 Checkout latency', time: ago(110), kind: 'comment' },
  { id: 'e3', who: 'Linh Pham', initials: 'LP', action: 'opened incident', target: 'INC-212', time: ago(130), kind: 'incident' },
  { id: 'e4', who: 'Mai Tran', initials: 'MT', action: 'invited', target: 'emma.garcia@acme.io', time: ago(300), kind: 'user' },
  { id: 'e5', who: 'Huy Le', initials: 'HL', action: 'changed flag', target: 'new-pricing → 20%', time: ago(420), kind: 'config' },
  { id: 'e6', who: 'CI', initials: 'CI', action: 'deployed', target: 'auth v3.2.0', time: ago(60 * 20), kind: 'deploy' },
]

export interface Mail {
  id: string
  from: string
  initials: string
  subject: string
  preview: string
  body: string
  time: Date
  unread: boolean
  starred: boolean
  folder: 'inbox' | 'sent' | 'archive'
  labels: string[]
}

export const mails: Mail[] = (() => {
  const r = rng(55)
  const SUBJECTS = ['Q4 roadmap review', 'Incident INC-212 postmortem', 'Your invoice is ready', 'Design review: new dashboard', 'Welcome Emma to the team', 'Customer escalation: Globex', 'Weekly metrics digest', 'On-call handover']
  return SUBJECTS.map((subject, i) => {
    const u = users[(i * 5 + 3) % users.length]
    return {
      id: `m${i}`,
      from: u.name,
      initials: u.initials,
      subject,
      preview: 'Hi team, sharing the latest notes before our sync. Please take a look and leave comments by Friday.',
      body: `Hi Mai,\n\n${subject} — here are the details we discussed. The numbers are in the attached dashboard and the action items are tracked on the board.\n\nThanks,\n${u.name.split(' ')[0]}`,
      time: ago(i * 95 + Math.floor(r() * 60)),
      unread: i < 3,
      starred: i === 1 || i === 5,
      folder: i === 6 ? 'archive' : 'inbox',
      labels: i % 3 === 0 ? ['Work'] : i % 3 === 1 ? ['Incidents'] : [],
    }
  })
})()

export interface ChatThread {
  id: string
  name: string
  initials: string
  online: boolean
  messages: { id: string; mine: boolean; text: string; time: Date }[]
}

export const chats: ChatThread[] = [
  {
    id: 'c1',
    name: 'Duc Nguyen',
    initials: 'DN',
    online: true,
    messages: [
      { id: '1', mine: false, text: 'Checkout p95 is still above 600 ms.', time: ago(30) },
      { id: '2', mine: true, text: 'Looking at the traces now, ChargeCard is the slow span.', time: ago(28) },
      { id: '3', mine: false, text: 'Billing is returning 502s too. Opening an incident.', time: ago(26) },
      { id: '4', mine: true, text: 'Ack. I will roll back billing to v4.9.', time: ago(25) },
    ],
  },
  { id: 'c2', name: 'Platform team', initials: 'PT', online: false, messages: [{ id: '1', mine: false, text: 'Node-7 disk is at 88%, cleaning images.', time: ago(55) }] },
  { id: 'c3', name: 'Linh Pham', initials: 'LP', online: true, messages: [{ id: '1', mine: false, text: 'Can you approve the design review?', time: ago(140) }] },
]

export type TaskStatus = 'backlog' | 'todo' | 'doing' | 'review' | 'done'

export interface Task {
  id: string
  title: string
  status: TaskStatus
  priority: 'low' | 'medium' | 'high' | 'urgent'
  assignee: string
  initials: string
  due?: Date
  tags: string[]
  /** Minutes. */
  estimate?: number
  /** The parent task (one level of subtasks). */
  parentId?: string
  /** Id of a task colour (TASK_COLORS on the Tasks page). */
  color?: string
  repeat?: TaskRepeat | null
  planned?: TaskTimeBlock[]
  reminders?: TaskReminder[]
}

export const tasks: Task[] = (() => {
  const r = rng(77)
  const TITLES = ['Roll back billing to v4.9', 'Add p95 SLO alert for checkout', 'Write INC-212 postmortem', 'Clean up node-7 docker images', 'New pricing experiment 20%', 'Migrate auth to Postgres 17', 'Dashboard empty states', 'Invite flow copy review', 'Rotate api.acme.io certificate', 'Log retention to 30 days', 'Onboarding checklist', 'Status page design']
  const STATUSES: TaskStatus[] = ['doing', 'todo', 'review', 'doing', 'backlog', 'todo', 'review', 'done', 'todo', 'backlog', 'done', 'doing']
  return TITLES.map((title, i) => {
    const u = users[(i * 7 + 1) % 20]
    return { id: `T-${140 + i}`, ...(i === 7 && { parentId: 'T-150' }), ...(i === 2 && { color: 'red', repeat: null }), title, status: STATUSES[i], priority: pick(r, ['low', 'medium', 'high', 'urgent'] as const), assignee: u.name, initials: u.initials, due: r() < 0.7 ? ago(-60 * 24 * Math.floor(r() * 10 - 2)) : undefined, tags: [pick(r, ['backend', 'frontend', 'infra', 'design'])] }
  })
})()

export interface CalEvent {
  id: string
  title: string
  date: string // YYYY-MM-DD
  time?: string
  /** End time, HH:MM. */
  end?: string
  kind: 'meeting' | 'deploy' | 'oncall' | 'holiday' | 'task'
  /** Set when the event is a planned task (dropped from the plan panel). */
  taskId?: string
}

export const events: CalEvent[] = [
  { id: 'ev1', title: 'Postmortem INC-212', date: '2026-12-10', time: '10:00', end: '11:00', kind: 'meeting' },
  { id: 'ev2', title: 'Release v2.15', date: '2026-12-11', time: '15:00', end: '16:00', kind: 'deploy' },
  { id: 'ev3', title: 'On-call: Mai', date: '2026-12-14', kind: 'oncall' },
  { id: 'ev4', title: 'Design review', date: '2026-12-09', time: '16:30', end: '17:30', kind: 'meeting' },
  { id: 'ev8', title: 'Standup', date: '2026-12-09', time: '09:15', end: '09:30', kind: 'meeting' },
  { id: 'ev9', title: '1:1 Linh', date: '2026-12-08', time: '11:00', end: '11:30', kind: 'meeting' },
  { id: 'ev5', title: 'Christmas', date: '2026-12-25', kind: 'holiday' },
  { id: 'ev6', title: 'Quarter planning', date: '2026-12-17', time: '09:30', kind: 'meeting' },
  { id: 'ev7', title: 'DB maintenance', date: '2026-12-20', time: '02:00', kind: 'deploy' },
]

export interface FileItem {
  id: string
  name: string
  kind: 'folder' | 'pdf' | 'image' | 'sheet' | 'doc' | 'zip'
  size?: number
  modified: Date
  owner: string
}

export const files: FileItem[] = [
  { id: 'f1', name: 'Postmortems', kind: 'folder', modified: ago(130), owner: 'Linh Pham' },
  { id: 'f2', name: 'Design', kind: 'folder', modified: ago(60 * 30), owner: 'Mai Tran' },
  { id: 'f3', name: 'INC-212.pdf', kind: 'pdf', size: 482_000, modified: ago(140), owner: 'Linh Pham' },
  { id: 'f4', name: 'dashboard-v3.png', kind: 'image', size: 2_310_000, modified: ago(60 * 5), owner: 'Mai Tran' },
  { id: 'f5', name: 'Q4-metrics.xlsx', kind: 'sheet', size: 128_000, modified: ago(60 * 48), owner: 'Duc Nguyen' },
  { id: 'f6', name: 'Runbook-billing.docx', kind: 'doc', size: 64_000, modified: ago(60 * 72), owner: 'Huy Le' },
  { id: 'f7', name: 'logs-2026-12-08.zip', kind: 'zip', size: 48_200_000, modified: ago(60 * 20), owner: 'CI' },
]

export const plans = [
  { id: 'starter', name: 'Starter', monthly: 0, desc: 'For side projects', features: ['3 dashboards', '7-day log retention', 'Community support'] },
  { id: 'team', name: 'Team', monthly: 49, desc: 'For growing teams', features: ['Unlimited dashboards', '30-day retention', 'Alerting & on-call', 'SSO'], popular: true },
  { id: 'business', name: 'Business', monthly: 199, desc: 'For scale and compliance', features: ['Everything in Team', '400-day retention', 'Audit log', 'Priority support'] },
]

export const invoices = Array.from({ length: 8 }, (_, i) => ({
  id: `INV-2026-${String(12 - i).padStart(3, '0')}`,
  date: ago(60 * 24 * 30 * i + 60 * 26),
  amount: i === 0 ? 4820 : 4820 - i * 110,
  status: (i === 0 ? 'paid' : i === 3 ? 'refunded' : 'paid') as 'paid' | 'refunded' | 'due',
}))
