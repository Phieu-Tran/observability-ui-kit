import { useState } from 'react'
import type { BlockDoc } from '../types'
import { DEMO_PERMISSION_GROUPS, DEMO_ROLES, DEMO_GRANTS } from '../_demo/admin'
import { RolePermissions } from './component'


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
