import { act, render, renderHook, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes, HeroRouter } from '../App'
import { auditGroupOf, currentSessionId, endSessions, recordingViewed, signIns, useAccess } from './data/access'
import { NOW } from './data/seed'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <HeroRouter>
        <AppRoutes />
      </HeroRouter>
    </MemoryRouter>,
  )
}
const store = () => renderHook(() => useAccess()).result

describe('access data', () => {
  it('has unique ids, nothing in the future and links that resolve', () => {
    const { sessions, audit } = store().current
    for (const list of [sessions, audit, signIns]) expect(new Set(list.map((x) => x.id)).size).toBe(list.length)
    for (const s of sessions) {
      expect(s.startedAt.getTime()).toBeLessThanOrEqual(NOW.getTime())
      if (s.endedAt) expect(s.endedAt.getTime()).toBeGreaterThanOrEqual(s.startedAt.getTime())
    }
    const ids = new Set(sessions.map((s) => s.id))
    for (const e of audit) if (e.sessionId) expect(ids).toContain(e.sessionId)
    for (const x of signIns) if (x.sessionId) expect(ids).toContain(x.sessionId)
  })

  it('ending a session and watching a recording are audited', () => {
    const r = store()
    const s = r.current.sessions.find((x) => x.kind === 'kubernetes' && !x.endedAt)!
    const before = r.current.audit.length
    act(() => endSessions([s.id]))
    expect(r.current.sessions.find((x) => x.id === s.id)!.endedAt).not.toBeNull()
    act(() => recordingViewed(r.current.sessions.find((x) => x.recording)!))
    expect(r.current.audit).toHaveLength(before + 2)
  })
})

describe('Audit & access', () => {
  it('the audit log filters by a key:value query from the URL', async () => {
    renderAt('/audit?q=result%3Adenied&range=14d')
    const table = await screen.findByRole('grid', { name: 'Audit events' })
    const rows = within(table).getAllByRole('row').slice(1)
    expect(rows.length).toBeGreaterThan(0)
    for (const row of rows) expect(within(row).getByText('Denied')).toBeInTheDocument()
  })

  it('the kind of action narrows the list, works with the query, and every action has a kind', async () => {
    for (const e of store().current.audit) expect(auditGroupOf(e.action)).not.toBe('other')
    renderAt('/audit?range=14d')
    const kinds = await screen.findByRole('radiogroup', { name: 'Kind of action' })
    const total = Number(within(kinds).getByRole('radio', { name: /^All/ }).textContent!.replace(/\D/g, ''))
    const each = within(kinds).getAllByRole('radio').slice(1).map((x) => Number(x.textContent!.replace(/\D/g, '')))
    expect(each.reduce((a, b) => a + b, 0)).toBe(total)
    await userEvent.click(within(kinds).getByRole('radio', { name: /^Alerts/ }))
    const rows = within(screen.getByRole('grid', { name: 'Audit events' })).getAllByRole('row').slice(1)
    expect(rows.length).toBeGreaterThan(0)
    for (const row of rows) expect(row.textContent).toMatch(/alert_rule\.|silence\./)
  })

  it('sign-ins: pressing a reason keeps only those attempts', async () => {
    renderAt('/audit?tab=signins')
    const reasons = await screen.findByRole('list', { name: 'Reasons' })
    await userEvent.click(within(reasons).getByRole('button', { name: /Wrong password/ }))
    const rows = within(screen.getByRole('grid', { name: 'Sign-ins' })).getAllByRole('row').slice(1)
    for (const row of rows) expect(within(row).getByText('Wrong password')).toBeInTheDocument()
  })

  it('your own web session cannot be ended from the list', async () => {
    renderAt('/audit?tab=sessions')
    const table = await screen.findByRole('grid', { name: 'Web sessions' })
    const mine = within(table).getByText('You').closest('tr')!
    expect(currentSessionId).toBeTruthy()
    expect(within(mine).queryByRole('button', { name: /End/ })).toBeNull()
  })

  it('a recorded session can be replayed; one from logs says why it cannot', async () => {
    const { sessions } = store().current
    const recorded = sessions.find((x) => x.recording && x.endedAt)!
    const { unmount } = renderAt(`/audit/sessions/${recorded.id}`)
    expect(await screen.findByRole('button', { name: 'Play' })).toBeInTheDocument()
    unmount()
    const logs = sessions.find((x) => x.kind === 'ssh' && !x.recording)!
    renderAt(`/audit/sessions/${logs.id}`)
    expect(await screen.findByText('From logs')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Play' })).toBeNull()
  })

  it('an unknown session says so', async () => {
    renderAt('/audit/sessions/nope')
    expect(await screen.findByText('Session not found')).toBeInTheDocument()
  })

  it('the Nginx access stream opens the Access view of Logs', async () => {
    renderAt('/observability/logs?stream=61b7c2d1e0a9')
    const paths = await screen.findByRole('list', { name: /paths/i })
    await waitFor(() => expect(within(paths).getAllByRole('listitem').length).toBeGreaterThan(1))
  })
})
