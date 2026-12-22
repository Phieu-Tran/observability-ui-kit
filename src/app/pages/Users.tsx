import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Key } from '@heroui/react'
import {
  Avatar,
  Button,
  Card,
  Chip,
  Description,
  Drawer,
  Dropdown,
  FieldError,
  Form,
  Input,
  Label,
  Link,
  ListBox,
  Modal,
  Select,
  TextField,
  toast,
  Tabs,
} from '@heroui/react'
import { EllipsisVertical, Envelope, Magnifier, PersonPlus, TrashBin } from '@gravity-ui/icons'
import { DataTable, type DataTableColumn } from '../../blocks/data-table/component'
import { EmptyBlock } from '../../blocks/empty-block/component'
import { FilterBar } from '../../blocks/filter-bar/component'
import { DescriptionList } from '../../composites/description-list/component'
import { HoverCard, HoverCardBody } from '../../composites/hover-card/component'
import { Popconfirm } from '../../composites/popconfirm/component'
import { StatusDot } from '../../composites/status-dot/component'
import { TreeSelect } from '../../composites/tree-select/component'
import { SERVICE_TREE } from '../data/org'
import { PageHeader } from '../../blocks/page-header/component'
import { TEAM_NAMES, users as seedUsers, type Role, type User, type UserStatus } from '../data/people'
import { fmtDate, NOW, relative } from '../data/seed'
import { AuditLog } from '../../blocks/audit-log/component'
import { ItemCard, ItemCardGroup } from '../../composites/item-card/component'
import { currentSessionId, useAccess } from '../data/access'
import { EndSessionButton, KindIcon } from './audit/SessionTable'
import { AppLayout } from '../layout/AppLayout'

const ROLES: Role[] = ['Owner', 'Admin', 'Editor', 'Viewer']
const STATUS_KIND = { active: 'success', invited: 'pending', suspended: 'error' } as const satisfies Record<UserStatus, string>
const PAGE = 10

function InviteModal({ isOpen, onOpenChange, onInvite }: { isOpen: boolean; onOpenChange: (o: boolean) => void; onInvite: (u: User) => void }) {
  const [role, setRole] = useState<Key | null>('Editor')
  const [team, setTeam] = useState<Key | null>('Platform')
  const [access, setAccess] = useState<string[]>(['api-gateway', 'auth', 'notifications'])
  return (
    <Modal>
      <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-md">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>Invite a teammate</Modal.Heading>
            </Modal.Header>
            <Form
              className="flex flex-col"
              onSubmit={(e) => {
                e.preventDefault()
                const data = new FormData(e.currentTarget)
                const name = String(data.get('name'))
                const email = String(data.get('email'))
                onInvite({
                  id: `u${Date.now()}`,
                  name,
                  email,
                  initials: name
                    .split(' ')
                    .map((p) => p[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase(),
                  role: role as Role,
                  team: String(team),
                  status: 'invited',
                  lastActive: NOW,
                  location: '—',
                  title: '—',
                  online: false,
                })
                toast.success(`Invitation sent to ${email}`)
                onOpenChange(false)
              }}
            >
              <Modal.Body className="flex flex-col gap-4">
                <TextField name="name" isRequired>
                  <Label>Full name</Label>
                  <Input placeholder="Emma Garcia" />
                  <FieldError />
                </TextField>
                <TextField name="email" type="email" isRequired validate={(v) => (v && !v.endsWith('@acme.io') ? 'Use an @acme.io address' : null)}>
                  <Label>Work email</Label>
                  <Input placeholder="emma.garcia@acme.io" />
                  <Description>Only company addresses can join this workspace.</Description>
                  <FieldError />
                </TextField>
                <div className="grid grid-cols-2 gap-3">
                  <Select value={role} onChange={setRole} isRequired>
                    <Label>Role</Label>
                    <Select.Trigger>
                      <Select.Value />
                      <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                      <ListBox>
                        {ROLES.filter((r) => r !== 'Owner').map((r) => (
                          <ListBox.Item key={r} id={r} textValue={r}>
                            {r}
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        ))}
                      </ListBox>
                    </Select.Popover>
                  </Select>
                  <Select value={team} onChange={setTeam}>
                    <Label>Team</Label>
                    <Select.Trigger>
                      <Select.Value />
                      <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                      <ListBox>
                        {TEAM_NAMES.map((t) => (
                          <ListBox.Item key={t} id={t} textValue={t}>
                            {t}
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        ))}
                      </ListBox>
                    </Select.Popover>
                  </Select>
                </div>
                <TreeSelect
                  label="Service access"
                  items={SERVICE_TREE}
                  selectionMode="multiple"
                  value={access}
                  onChange={setAccess}
                  showSearch
                  fullWidth
                  placeholder="No services yet"
                  description="They can read dashboards, logs and alerts for these services. A whole team shows as one chip."
                />
              </Modal.Body>
              <Modal.Footer>
                <Button slot="close" variant="secondary">
                  Cancel
                </Button>
                <Button type="submit">
                  <Envelope />
                  Send invite
                </Button>
              </Modal.Footer>
            </Form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}

/** Where this person is signed in now, each with a way to end it. */
function UserSessions({ user }: { user: User }) {
  const { sessions } = useAccess()
  const live = sessions.filter((s) => s.user.id === user.id && !s.endedAt)
  return (
    <div className="flex flex-col gap-3">
      {live.length === 0 ? (
        <p className="text-sm text-muted">Not signed in anywhere right now.</p>
      ) : (
        <ItemCardGroup aria-label={`Open sessions of ${user.name}`}>
          {live.map((s) => (
            <ItemCard
              key={s.id}
              variant="secondary"
              icon={<KindIcon s={s} />}
              title={s.target?.name ?? s.device}
              description={`${s.place.city} · active ${relative(s.lastActiveAt)}`}
              action={
                s.id === currentSessionId ? (
                  <Chip size="sm" variant="soft" color="accent">
                    You
                  </Chip>
                ) : (
                  <EndSessionButton ids={[s.id]} sessions={sessions} variant="tertiary">
                    End
                  </EndSessionButton>
                )
              }
            />
          ))}
        </ItemCardGroup>
      )}
      <Link href={`/audit?tab=sessions&state=all&range=14d&q=${encodeURIComponent(user.email)}`} className="self-start text-sm">
        All sessions of {user.name}
      </Link>
    </div>
  )
}

/** The last things this person changed, from the audit log. */
function UserActivity({ user }: { user: User }) {
  const { audit } = useAccess()
  const entries = audit
    .filter((e) => e.actor.userId === user.id)
    .slice(0, 8)
    .map((e) => ({ id: e.id, at: e.at, actor: { name: e.actor.name, initials: e.actor.initials }, action: e.action, summary: e.summary, target: e.object, severity: e.sensitive ? ('warning' as const) : undefined, ip: e.ip, changes: e.changes }))
  return (
    <div className="flex flex-col gap-3">
      {entries.length ? <AuditLog entries={entries} filters={false} /> : <p className="text-sm text-muted">No changes in the last two weeks.</p>}
      <Link href={`/audit?range=14d&q=${encodeURIComponent(`actor:"${user.name}"`)}`} className="self-start text-sm">
        Open in the audit log
      </Link>
    </div>
  )
}

function UserDrawer({ user, onClose, onOpenProfile }: { user: User | null; onClose: () => void; onOpenProfile: (u: User) => void }) {
  return (
    <Drawer>
      <Drawer.Backdrop isOpen={Boolean(user)} onOpenChange={(o) => !o && onClose()}>
        <Drawer.Content placement="right">
          <Drawer.Dialog className="w-full sm:max-w-lg">
            <Drawer.CloseTrigger />
            {user && (
              <>
                <Drawer.Header>
                  <div className="flex items-center gap-3">
                    <Avatar size="lg">
                      <Avatar.Fallback>{user.initials}</Avatar.Fallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <Drawer.Heading>{user.name}</Drawer.Heading>
                      <span className="text-sm text-muted">{user.title}</span>
                    </div>
                  </div>
                </Drawer.Header>
                <Drawer.Body className="flex flex-col gap-6">
                  <Tabs key={user.id} defaultSelectedKey="about">
                    <Tabs.ListContainer>
                      <Tabs.List aria-label="User details">
                        {['About', 'Sessions', 'Activity'].map((l) => (
                          <Tabs.Tab key={l} id={l.toLowerCase()}>
                            {l}
                            <Tabs.Indicator />
                          </Tabs.Tab>
                        ))}
                      </Tabs.List>
                    </Tabs.ListContainer>
                    <Tabs.Panel id="about" className="px-0 pt-4">
                      <DescriptionList
                        columns={1}
                        items={[
                          { label: 'Email', value: user.email },
                          { label: 'Role', value: <Chip size="sm" variant="soft" color={user.role === 'Owner' ? 'accent' : 'default'}>{user.role}</Chip> },
                          { label: 'Team', value: user.team },
                          { label: 'Status', value: <StatusDot status={user.status === 'active' ? 'success' : user.status === 'invited' ? 'pending' : 'error'} label={user.status} /> },
                          { label: 'Location', value: user.location },
                          { label: 'Last active', value: relative(user.lastActive) },
                        ]}
                      />
                    </Tabs.Panel>
                    <Tabs.Panel id="sessions" className="px-0 pt-4">
                      <UserSessions user={user} />
                    </Tabs.Panel>
                    <Tabs.Panel id="activity" className="px-0 pt-4">
                      <UserActivity user={user} />
                    </Tabs.Panel>
                  </Tabs>
                </Drawer.Body>
                <Drawer.Footer>
                  <Button variant="secondary" onPress={() => onOpenProfile(user)}>
                    Open full profile
                  </Button>
                  <Button slot="close">Done</Button>
                </Drawer.Footer>
              </>
            )}
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  )
}

/** Users admin: tabs by status, search, role filter, sort, multi-select bulk actions, invite modal, detail drawer. */
export function Users() {
  const navigate = useNavigate()
  const [list, setList] = useState<User[]>(seedUsers)
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [role, setRole] = useState('')
  const [page, setPage] = useState(1)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [detail, setDetail] = useState<User | null>(null)

  const counts = useMemo(() => ({ all: list.length, active: list.filter((u) => u.status === 'active').length, invited: list.filter((u) => u.status === 'invited').length, suspended: list.filter((u) => u.status === 'suspended').length }), [list])

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return list.filter((u) => (tab === 'all' || u.status === tab) && (!role || u.role === role) && (!q || u.name.toLowerCase().includes(q) || u.email.includes(q) || u.team.toLowerCase().includes(q)))
  }, [list, tab, role, query])

  // Any filter change sends the user back to page 1.
  const filter =
    <V,>(set: (v: V) => void) =>
    (v: V) => {
      set(v)
      setPage(1)
    }

  const remove = (ids: string[]) => {
    setList((l) => l.filter((u) => !ids.includes(u.id) || u.role === 'Owner'))
    toast.success(`${ids.length} user${ids.length > 1 ? 's' : ''} removed`)
  }

  const columns: DataTableColumn<User>[] = [
    {
      id: 'name',
      header: 'Name',
      pin: 'start',
      width: 260,
      csvValue: (u) => `${u.name} <${u.email}>`,
      sortValue: (u) => u.name,
      cell: (u) => (
        <div className="flex items-center gap-3">
          <Avatar size="sm">
            <Avatar.Fallback>{u.initials}</Avatar.Fallback>
          </Avatar>
          <div className="flex min-w-0 flex-col items-start">
            {/* Rest the pointer on the name (or Tab to it) for the person's card without opening the drawer. */}
            <HoverCard
              aria-label={`${u.name} details`}
              placement="end"
              width="18rem"
              content={
                <HoverCardBody
                  media={
                    <Avatar size="md">
                      <Avatar.Fallback>{u.initials}</Avatar.Fallback>
                    </Avatar>
                  }
                  title={u.name}
                  subtitle={`${u.title} · ${u.team}`}
                  status={<StatusDot status={STATUS_KIND[u.status]} label={u.status} size="sm" pulse={false} />}
                  footer={
                    <Button size="sm" variant="secondary" onPress={() => setDetail(u)}>
                      Open profile
                    </Button>
                  }
                >
                  <DescriptionList
                    size="sm"
                    layout="vertical"
                    columns={2}
                    items={[
                      { label: 'Role', value: u.role },
                      { label: 'Location', value: u.location },
                      { label: 'Last active', value: relative(u.lastActive) },
                      { label: 'Email', value: <span className="break-all">{u.email}</span> },
                    ]}
                  />
                </HoverCardBody>
              }
            >
              <Link onPress={() => setDetail(u)} className="font-medium text-foreground no-underline hover:underline">
                {u.name}
              </Link>
            </HoverCard>
            <span className="truncate text-xs text-muted">{u.email}</span>
          </div>
        </div>
      ),
    },
    {
      id: 'role',
      header: 'Role',
      width: 140,
      sortValue: (u) => u.role,
      // Owners keep their role; everyone else can be changed in place (double-click, the pencil, Enter or F2).
      edit: {
        type: 'select',
        options: ROLES.filter((r) => r !== 'Owner').map((r) => ({ id: r, label: r })),
        value: (u) => u.role,
        onSave: (u, v) => {
          if (u.role === 'Owner') return 'The owner’s role cannot change here.'
          setList((l) => l.map((x) => (x.id === u.id ? { ...x, role: v as User['role'] } : x)))
          toast.success(`${u.name} is now ${v}`)
        },
      },
      cell: (u) => (
        <Chip size="sm" variant="soft" color={u.role === 'Owner' ? 'accent' : 'default'}>
          {u.role}
        </Chip>
      ),
    },
    { id: 'team', header: 'Team', width: 140, sortValue: (u) => u.team, cell: (u) => u.team },
    { id: 'status', header: 'Status', sortValue: (u) => u.status, cell: (u) => <StatusDot status={STATUS_KIND[u.status]} label={u.status} size="sm" variant="badge" /> },
    { id: 'lastActive', header: 'Last active', sortValue: (u) => u.lastActive.getTime(), cell: (u) => <span className="text-sm text-muted">{relative(u.lastActive)}</span> },
    {
      id: 'actions',
      header: 'Actions',
      hideHeader: true,
      cell: (u) => (
        <Dropdown>
          <Button isIconOnly size="sm" variant="ghost" aria-label={`Actions for ${u.name}`}>
            <EllipsisVertical />
          </Button>
          <Dropdown.Popover placement="bottom end">
            <Dropdown.Menu
              aria-label={`Actions for ${u.name}`}
              onAction={(k) => {
                if (k === 'view') setDetail(u)
                if (k === 'profile') navigate(`/users/${u.id}`)
                if (k === 'suspend') {
                  setList((l) => l.map((x) => (x.id === u.id ? { ...x, status: x.status === 'suspended' ? 'active' : 'suspended' } : x)))
                  toast(`${u.name} ${u.status === 'suspended' ? 'reactivated' : 'suspended'}`)
                }
              }}
              disabledKeys={u.role === 'Owner' ? ['suspend'] : []}
            >
              <Dropdown.Item id="view" textValue="Quick view">
                <Label>Quick view</Label>
              </Dropdown.Item>
              <Dropdown.Item id="profile" textValue="Open profile">
                <Label>Open profile</Label>
              </Dropdown.Item>
              <Dropdown.Item id="suspend" textValue="Suspend" variant="danger">
                <Label>{u.status === 'suspended' ? 'Reactivate' : 'Suspend'}</Label>
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      ),
    },
  ]

  return (
    <AppLayout crumbs={[{ label: 'Admin' }, { label: 'Users' }]}>
      <PageHeader
        pretitle="Admin"
        title="Users"
        description={`${counts.all} people in the Acme workspace.`}
        actions={
          <Button onPress={() => setInviteOpen(true)}>
            <PersonPlus />
            Invite user
          </Button>
        }
      />

      <Card>
        <Card.Content>
          <DataTable
            aria-label="Users"
            columns={columns}
            rows={rows}
            getRowId={(u) => u.id}
            getRowLabel={(u) => u.name}
            defaultSort={{ column: 'name', direction: 'ascending' }}
            selectable
            bulkBar="floating"
            pageSize={PAGE}
            page={page}
            onPageChange={setPage}
            minWidth={980}
            resizable
            columnMenu
            exportCsv={{ filename: 'acme-users.csv' }}
            onRowAction={setDetail}
            summary={({ from, to, total }) => `Showing ${from}–${to} of ${total} · updated ${fmtDate(NOW)}`}
            toolbar={
              <FilterBar
                segments={{
                  'aria-label': 'Filter by status',
                  value: tab,
                  onChange: filter(setTab),
                  options: (['all', 'active', 'invited', 'suspended'] as const).map((k) => ({ id: k, label: k[0].toUpperCase() + k.slice(1), count: counts[k] })),
                }}
                search={{ 'aria-label': 'Search users', value: query, onChange: filter(setQuery), placeholder: 'Name, email or team' }}
                filters={[{ id: 'role', label: 'Role', value: role, onChange: filter(setRole), options: ROLES.map((r) => ({ id: r, label: r })) }]}
                isFiltered={Boolean(query || role || tab !== 'all')}
                onClear={() => {
                  setQuery('')
                  setRole('')
                  setTab('all')
                  setPage(1)
                }}
              />
            }
            bulkActions={(ids, clear) => (
              <>
                <Button size="sm" variant="secondary" onPress={() => toast(`Reminder sent to ${ids.length} people`)}>
                  <Envelope />
                  Send reminder
                </Button>
                <Popconfirm
                  tone="danger"
                  title={`Remove ${ids.length} users?`}
                  description="They lose access immediately. The owner is never removed."
                  confirmLabel="Remove"
                  onConfirm={() => {
                    remove(ids)
                    clear()
                  }}
                >
                  <Button size="sm" variant="danger-soft">
                    <TrashBin />
                    Remove
                  </Button>
                </Popconfirm>
              </>
            )}
            emptyState={<EmptyBlock card={false} size="sm" icon={<Magnifier />} title="No users match" description="Try another search or clear the filters." />}
          />
        </Card.Content>
      </Card>

      <InviteModal isOpen={inviteOpen} onOpenChange={setInviteOpen} onInvite={(u) => setList((l) => [u, ...l])} />
      <UserDrawer user={detail} onClose={() => setDetail(null)} onOpenProfile={(u) => navigate(`/users/${u.id}`)} />
    </AppLayout>
  )
}
