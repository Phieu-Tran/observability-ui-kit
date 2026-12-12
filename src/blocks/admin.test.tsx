import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { ApiKeys } from './api-keys/component'
import { DEMO_AUDIT } from './audit-log/doc'
import { AuditLog } from './audit-log/component'
import { NotificationCenter } from './notification-center/component'
import { demoNotifications } from './notification-center/doc'
import { NotificationPreferences } from './notification-preferences/component'
import { DEMO_CHANNELS, DEMO_PREF_EVENTS, DEMO_PREFS } from './notification-preferences/doc'
import { RolePermissions } from './role-permissions/component'
import { DEMO_GRANTS, DEMO_PERMISSION_GROUPS, DEMO_ROLES } from './role-permissions/doc'

describe('Admin blocks', () => {
  it('ApiKeys creates a key and shows the secret once', async () => {
    const onCreate = vi.fn(async () => ({ secret: 'acme_live_secret_1234' }))
    render(<ApiKeys keys={[]} scopes={[{ id: 'read', label: 'Read data' }]} onCreate={onCreate} onRevoke={() => {}} />)
    await userEvent.click(screen.getByRole('button', { name: 'Create API key' }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.type(within(dialog).getByRole('textbox', { name: /Name/ }), 'CI')
    await userEvent.click(within(dialog).getByRole('checkbox', { name: /Read data/ }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Create' }))
    expect(onCreate).toHaveBeenCalledWith({ name: 'CI', scopes: ['read'], expiresInDays: 30 })
    expect(await within(dialog).findByDisplayValue('acme_live_secret_1234')).toBeInTheDocument()
  })

  it('AuditLog filters by text and opens changes', async () => {
    render(<AuditLog entries={DEMO_AUDIT} />)
    await userEvent.type(screen.getByRole('searchbox', { name: /Search people/ }), 'grafana')
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    await userEvent.click(screen.getByRole('button', { name: /Linh Pham created/ }))
    expect(screen.getByRole('table')).toHaveTextContent('90 days')
  })

  it('RolePermissions grants a whole group for one role', async () => {
    function Demo() {
      const [v, setV] = useState(DEMO_GRANTS)
      return <RolePermissions groups={DEMO_PERMISSION_GROUPS} roles={DEMO_ROLES} value={v} onChange={setV} />
    }
    render(<Demo />)
    const group = screen.getByRole('checkbox', { name: 'All of Alerts for Editor' })
    expect((group as HTMLInputElement).indeterminate).toBe(true)
    await userEvent.click(group)
    expect(screen.getByRole('checkbox', { name: 'Editor: Edit alert rules' })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Owner: Manage billing' })).toBeDisabled()
  })

  it('NotificationPreferences keeps required channels on', async () => {
    const onChange = vi.fn()
    render(<NotificationPreferences events={DEMO_PREF_EVENTS} channels={DEMO_CHANNELS} value={DEMO_PREFS} onChange={onChange} required={{ login: ['email'] }} />)
    expect(screen.getByRole('checkbox', { name: 'New sign-in to your account by Email' })).toBeDisabled()
    await userEvent.click(screen.getByRole('switch', { name: 'Everything by Email' }))
    expect(onChange.mock.calls[0][0].comment).toContain('email')
  })

  it('NotificationCenter filters unread and marks read', async () => {
    const onMarkRead = vi.fn()
    render(<NotificationCenter items={demoNotifications()} onOpen={() => {}} onMarkRead={onMarkRead} />)
    expect(screen.getByRole('group', { name: 'Today' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('tab', { name: /Unread/ }))
    expect(screen.getAllByRole('button', { name: 'Mark as read' })).toHaveLength(3)
    await userEvent.click(screen.getAllByRole('button', { name: 'Mark as read' })[0])
    expect(onMarkRead).toHaveBeenCalledWith(['n1'])
  })
})
