'use client'

import { Fragment, type ReactNode } from 'react'
import { Checkbox, Chip } from '@heroui/react'
import { LockFill } from '@gravity-ui/icons'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface Permission {
  id: string
  label: string
  description?: string
}

export interface PermissionGroup {
  id: string
  label: string
  permissions: Permission[]
}

export interface RoleColumn {
  id: string
  label: string
  description?: string
  /** Has every permission and cannot be edited (Owner). */
  locked?: boolean
  /** Members with this role, shown under its name. */
  members?: number
}

export interface RolePermissionsProps extends DomProps {
  groups: PermissionGroup[]
  roles: RoleColumn[]
  /** Granted permission ids per role id. */
  value: Record<string, string[]>
  onChange?: (value: Record<string, string[]>) => void
  readOnly?: boolean
  /** Text over the matrix for screen readers ("Permissions by role"). */
  'aria-label'?: string
  className?: string
}

function Box({ checked, indeterminate, label, disabled, onChange }: { checked: boolean; indeterminate?: boolean; label: string; disabled?: boolean; onChange: (v: boolean) => void }) {
  return (
    <Checkbox aria-label={label} isSelected={checked} isIndeterminate={indeterminate} isDisabled={disabled} onChange={onChange} className="justify-center">
      <Checkbox.Content>
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
      </Checkbox.Content>
    </Checkbox>
  )
}

/** Who can do what: permissions down the side in groups, roles across, a checkbox per pair, a whole group per role at once, and locked roles (Linear, Notion, GitHub org roles). */
export function RolePermissions({ groups, roles, value, onChange, readOnly, 'aria-label': ariaLabel, className, ...rest }: RolePermissionsProps) {
  const { t } = useKitI18n()
  const all = groups.flatMap((g) => g.permissions.map((p) => p.id))
  const has = (role: RoleColumn, perm: string) => role.locked || (value[role.id] ?? []).includes(perm)
  const set = (role: string, perms: string[], on: boolean) => {
    const cur = new Set(value[role] ?? [])
    perms.forEach((p) => (on ? cur.add(p) : cur.delete(p)))
    onChange?.({ ...value, [role]: all.filter((p) => cur.has(p)) })
  }
  const editable = (r: RoleColumn) => !readOnly && !r.locked && Boolean(onChange)
  const head: ReactNode = (
    <tr>
      <th scope="col" className="sticky start-0 z-[1] min-w-56 bg-surface-secondary px-4 py-3 text-start text-xs font-medium text-muted">
        {t('roles.permission')}
      </th>
      {roles.map((r) => {
        const n = r.locked ? all.length : all.filter((p) => has(r, p)).length
        return (
          <th key={r.id} scope="col" className="min-w-28 px-3 py-3 text-center align-bottom">
            <span className="flex flex-col items-center gap-0.5">
              <span className="flex items-center gap-1 text-sm font-semibold">
                {r.label}
                {r.locked && <LockFill className="size-3 text-muted" aria-label={t('roles.locked')} />}
              </span>
              {r.members !== undefined && <span className="text-xs font-normal text-muted">{r.members === 1 ? t('roles.memberOne') : t('roles.members', { count: r.members })}</span>}
              <Chip size="sm" variant="soft" className="mt-1 tabular-nums">
                {n}/{all.length}
              </Chip>
            </span>
          </th>
        )
      })}
    </tr>
  )
  return (
    <div {...rest} className={`w-full overflow-x-auto rounded-2xl border border-separator ${className ?? ''}`}>
      <table className="w-full border-collapse text-sm" aria-label={ariaLabel ?? t('roles.label')}>
        <thead className="bg-surface-secondary">{head}</thead>
        <tbody>
          {groups.map((g) => (
            <Fragment key={g.id}>
              <tr className="border-t border-separator bg-surface-secondary">
                <th scope="rowgroup" className="sticky start-0 z-[1] bg-surface-secondary px-4 py-2 text-start text-xs font-semibold">
                  {g.label}
                </th>
                {roles.map((r) => {
                  const ids = g.permissions.map((p) => p.id)
                  const n = ids.filter((p) => has(r, p)).length
                  return (
                    <td key={r.id} className="px-3 py-2 text-center">
                      <Box
                        label={t('roles.groupFor', { group: g.label, role: r.label })}
                        checked={n === ids.length}
                        indeterminate={n > 0 && n < ids.length}
                        disabled={!editable(r)}
                        onChange={(v) => set(r.id, ids, v)}
                      />
                    </td>
                  )
                })}
              </tr>
              {g.permissions.map((p) => (
                <tr key={p.id} className="border-t border-separator">
                  <th scope="row" className="sticky start-0 z-[1] bg-surface px-4 py-2.5 text-start font-normal">
                    <span className="flex flex-col">
                      <span>{p.label}</span>
                      {p.description && <span className="text-xs text-muted">{p.description}</span>}
                    </span>
                  </th>
                  {roles.map((r) => (
                    <td key={r.id} className="px-3 py-2.5 text-center">
                      <Box label={t('roles.cell', { role: r.label, permission: p.label })} checked={has(r, p.id)} disabled={!editable(r)} onChange={(v) => set(r.id, [p.id], v)} />
                    </td>
                  ))}
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  )
}
