// Sample data shared by the picker demos (Cascader, TreeSelect, Transfer, Mentions).
import type { CascaderOption } from '../cascader/component'
import type { MentionOption } from '../mentions/component'
import type { TransferItem } from '../transfer/component'
import type { TreeNode } from '../tree/component'

export const LOCATIONS: CascaderOption[] = [
  {
    value: 'vn',
    label: 'Vietnam',
    children: [
      { value: 'hcm', label: 'Ho Chi Minh City', children: [{ value: 'd1', label: 'District 1' }, { value: 'd3', label: 'District 3' }, { value: 'thu-duc', label: 'Thu Duc' }] },
      { value: 'hn', label: 'Hanoi', children: [{ value: 'hoan-kiem', label: 'Hoan Kiem' }, { value: 'cau-giay', label: 'Cau Giay' }] },
      { value: 'dn', label: 'Da Nang', children: [{ value: 'hai-chau', label: 'Hai Chau' }, { value: 'son-tra', label: 'Son Tra' }] },
    ],
  },
  {
    value: 'jp',
    label: 'Japan',
    children: [
      { value: 'tokyo', label: 'Tokyo', children: [{ value: 'shibuya', label: 'Shibuya' }, { value: 'minato', label: 'Minato' }] },
      { value: 'osaka', label: 'Osaka', children: [{ value: 'kita', label: 'Kita' }, { value: 'naniwa', label: 'Naniwa' }] },
    ],
  },
  {
    value: 'de',
    label: 'Germany',
    children: [
      { value: 'berlin', label: 'Berlin', children: [{ value: 'mitte', label: 'Mitte' }, { value: 'kreuzberg', label: 'Kreuzberg' }] },
      { value: 'bavaria', label: 'Bavaria', disabled: true, children: [{ value: 'munich', label: 'Munich' }] },
    ],
  },
]

export const CATEGORIES: CascaderOption[] = [
  { value: 'hardware', label: 'Hardware', children: [{ value: 'laptops', label: 'Laptops' }, { value: 'monitors', label: 'Monitors' }, { value: 'keyboards', label: 'Keyboards' }] },
  { value: 'software', label: 'Software', children: [{ value: 'licenses', label: 'Licenses' }, { value: 'saas', label: 'SaaS' }] },
  { value: 'services', label: 'Services' },
]

export const SERVICE_TREE: TreeNode[] = [
  {
    id: 'platform',
    label: 'Platform',
    children: [
      { id: 'api-gateway', label: 'api-gateway' },
      { id: 'auth', label: 'auth' },
      { id: 'notifications', label: 'notifications' },
    ],
  },
  {
    id: 'payments',
    label: 'Payments',
    children: [
      { id: 'checkout', label: 'checkout' },
      { id: 'billing', label: 'billing' },
    ],
  },
  {
    id: 'growth',
    label: 'Growth',
    children: [
      { id: 'search', label: 'search' },
      { id: 'recommendations', label: 'recommendations' },
    ],
  },
]

export const PERMISSIONS: TransferItem[] = [
  { key: 'dash.read', title: 'View dashboards', description: 'Read every dashboard' },
  { key: 'dash.write', title: 'Edit dashboards', description: 'Create and change panels' },
  { key: 'logs.read', title: 'Read logs', description: 'Search and export logs' },
  { key: 'alerts.ack', title: 'Acknowledge alerts', description: 'Ack and resolve' },
  { key: 'alerts.rules', title: 'Manage alert rules', description: 'Create, mute, delete rules' },
  { key: 'billing.read', title: 'View billing', description: 'Invoices and usage' },
  { key: 'billing.pay', title: 'Pay invoices', description: 'Requires Owner approval', disabled: true },
  { key: 'members.invite', title: 'Invite members', description: 'Send invitations' },
]

export const PEOPLE: MentionOption[] = [
  { id: 'mai', label: 'Mai Tran', description: 'SRE lead' },
  { id: 'duc', label: 'Duc Do', description: 'Designer' },
  { id: 'linh', label: 'Linh Bui', description: 'Product manager' },
  { id: 'huy', label: 'Huy Tanaka', description: 'Backend engineer' },
  { id: 'thao', label: 'Thao Tanaka', description: 'Frontend engineer' },
  { id: 'minh', label: 'Minh Rossi', description: 'Data engineer' },
]
