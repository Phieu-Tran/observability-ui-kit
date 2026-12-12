import { useState } from 'react'
import type { BlockDoc } from '../types'
import { RolePermissions, type PermissionGroup, type RoleColumn } from './component'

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

function Demo() {
  const [value, setValue] = useState(DEMO_GRANTS)
  return <RolePermissions groups={DEMO_PERMISSION_GROUPS} roles={DEMO_ROLES} value={value} onChange={setValue} />
}

export const doc: BlockDoc = {
  slug: 'role-permissions',
  name: 'RolePermissions',
  group: 'Forms',
  description: 'Who can do what: permissions down the side in groups, roles across with their member counts and totals, a checkbox per pair, a group checkbox (with a mixed state) per role, and locked roles that always have everything.',
  covers: ['Linear / Notion / GitHub org roles', 'AntD permission tables', 'RBAC matrices'],
  builtFrom: ['Checkbox', 'Chip', 'semantic tokens'],
  props: [
    {
      component: 'RolePermissions',
      rows: [
        { name: 'groups', type: '{ id, label, permissions: { id, label, description? }[] }[]', description: 'Rows, in groups.' },
        { name: 'roles', type: '{ id, label, description?, locked?, members? }[]', description: 'Columns; locked roles have every permission.' },
        { name: 'value / onChange', type: 'Record<roleId, permissionId[]>', description: 'Granted permissions per role.' },
        { name: 'readOnly', type: 'boolean', description: 'Show without editing.' },
      ],
    },
  ],
  a11y: ['A real table with row and column headers; each checkbox is named “Role: Permission”, group checkboxes “All of Group for Role” with a mixed state.', 'The permission column stays in view while the roles scroll sideways.'],
  demos: [
    { title: 'Editable', Demo: Demo },
    { title: 'Read-only', Demo: () => <RolePermissions groups={DEMO_PERMISSION_GROUPS.slice(0, 2)} roles={DEMO_ROLES.slice(1)} value={DEMO_GRANTS} readOnly /> },
  ],
}
