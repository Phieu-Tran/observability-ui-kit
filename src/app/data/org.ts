// Workspace organisation data: offices, service ownership, role permissions.
import type { CascaderOption } from '../../composites/cascader/component'
import type { TransferItem } from '../../composites/transfer/component'
import type { TreeNode } from '../../composites/tree/component'
import { services } from './telemetry'

export const OFFICES: CascaderOption[] = [
  {
    value: 'vn',
    label: 'Vietnam',
    children: [
      { value: 'hcm', label: 'Ho Chi Minh City', children: [{ value: 'd1', label: 'District 1 HQ' }, { value: 'thu-duc', label: 'Thu Duc Lab' }] },
      { value: 'hn', label: 'Hanoi', children: [{ value: 'cau-giay', label: 'Cau Giay' }] },
      { value: 'dn', label: 'Da Nang', children: [{ value: 'son-tra', label: 'Son Tra (remote hub)' }] },
    ],
  },
  { value: 'jp', label: 'Japan', children: [{ value: 'tokyo', label: 'Tokyo', children: [{ value: 'shibuya', label: 'Shibuya' }] }] },
  { value: 'de', label: 'Germany', children: [{ value: 'berlin', label: 'Berlin', children: [{ value: 'mitte', label: 'Mitte' }] }] },
  { value: 'remote', label: 'Remote' },
]

/** Services grouped by the team that owns them. */
export const SERVICE_TREE: TreeNode[] = [...new Set(services.map((s) => s.owner))].map((owner) => ({
  id: `team:${owner}`,
  label: owner,
  children: services.filter((s) => s.owner === owner).map((s) => ({ id: s.id, label: s.name })),
}))

export const PERMISSIONS: TransferItem[] = [
  { key: 'dash.read', title: 'View dashboards', description: 'Every dashboard and chart' },
  { key: 'dash.write', title: 'Edit dashboards', description: 'Create, change and share panels' },
  { key: 'logs.read', title: 'Read logs', description: 'Search and export log lines' },
  { key: 'traces.read', title: 'Read traces', description: 'Open traces and span details' },
  { key: 'alerts.ack', title: 'Acknowledge alerts', description: 'Ack, snooze and resolve' },
  { key: 'alerts.rules', title: 'Manage alert rules', description: 'Create, mute and delete rules' },
  { key: 'status.publish', title: 'Publish status updates', description: 'Post to the public status page' },
  { key: 'members.invite', title: 'Invite members', description: 'Send workspace invitations' },
  { key: 'billing.read', title: 'View billing', description: 'Invoices and usage' },
  { key: 'billing.pay', title: 'Pay invoices', description: 'Owner only', disabled: true },
]

export const ROLE_DEFAULTS: Record<'Admin' | 'Editor' | 'Viewer', string[]> = {
  Admin: ['dash.read', 'dash.write', 'logs.read', 'traces.read', 'alerts.ack', 'alerts.rules', 'status.publish', 'members.invite', 'billing.read'],
  Editor: ['dash.read', 'dash.write', 'logs.read', 'traces.read', 'alerts.ack'],
  Viewer: ['dash.read', 'logs.read', 'traces.read'],
}
