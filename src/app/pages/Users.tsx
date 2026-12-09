import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Key, Selection, SortDescriptor } from '@heroui/react'
import {
  Avatar,
  Button,
  Card,
  Checkbox,
  Chip,
  Description,
  Drawer,
  Dropdown,
  FieldError,
  Form,
  Input,
  Label,
  ListBox,
  Modal,
  Pagination,
  SearchField,
  Select,
  Table,
  ToggleButton,
  ToggleButtonGroup,
  TextField,
  toast,
} from '@heroui/react'
import { EllipsisVertical, Envelope, PersonPlus, TrashBin } from '@gravity-ui/icons'
import { DescriptionList } from '../../composites/description-list/component'
import { Popconfirm } from '../../composites/popconfirm/component'
import { Result } from '../../composites/result/component'
import { StatusDot } from '../../composites/status-dot/component'
import { TreeSelect } from '../../composites/tree-select/component'
import { SERVICE_TREE } from '../data/org'
import { PageHeader } from '../blocks/PageHeader'
import { TEAM_NAMES, users as seedUsers, type Role, type User, type UserStatus } from '../data/people'
import { fmtDate, NOW, relative } from '../data/seed'
import { AppLayout } from '../layout/AppLayout'

const ROLES: Role[] = ['Owner', 'Admin', 'Editor', 'Viewer']
const STATUS_KIND = { active: 'success', invited: 'pending', suspended: 'error' } as const satisfies Record<UserStatus, string>
const PAGE = 10

function SelectionBox({ label }: { label: string }) {
  return (
    <Checkbox aria-label={label} slot="selection">
      <Checkbox.Content>
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
      </Checkbox.Content>
    </Checkbox>
  )
}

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

function UserDrawer({ user, onClose, onOpenProfile }: { user: User | null; onClose: () => void; onOpenProfile: (u: User) => void }) {
  return (
    <Drawer>
      <Drawer.Backdrop isOpen={Boolean(user)} onOpenChange={(o) => !o && onClose()}>
        <Drawer.Content placement="right">
          <Drawer.Dialog className="w-full sm:max-w-md">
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
  const [tab, setTab] = useState<Key>('all')
  const [query, setQuery] = useState('')
  const [role, setRole] = useState<Key | null>('any')
  const [sort, setSort] = useState<SortDescriptor>({ column: 'name', direction: 'ascending' })
  const [selected, setSelected] = useState<Selection>(new Set())
  const [page, setPage] = useState(1)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [detail, setDetail] = useState<User | null>(null)

  const counts = useMemo(() => ({ all: list.length, active: list.filter((u) => u.status === 'active').length, invited: list.filter((u) => u.status === 'invited').length, suspended: list.filter((u) => u.status === 'suspended').length }), [list])

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = list.filter((u) => (tab === 'all' || u.status === tab) && (role === 'any' || !role || u.role === role) && (!q || u.name.toLowerCase().includes(q) || u.email.includes(q) || u.team.toLowerCase().includes(q)))
    const col = sort.column as keyof User
    return [...filtered].sort((a, b) => {
      const av = a[col] instanceof Date ? (a[col] as Date).getTime() : String(a[col])
      const bv = b[col] instanceof Date ? (b[col] as Date).getTime() : String(b[col])
      const cmp = av < bv ? -1 : av > bv ? 1 : 0
      return sort.direction === 'descending' ? -cmp : cmp
    })
  }, [list, tab, role, query, sort])

  const pages = Math.max(1, Math.ceil(rows.length / PAGE))
  const current = Math.min(page, pages)
  const visible = rows.slice((current - 1) * PAGE, current * PAGE)
  const selectedIds = selected === 'all' ? rows.map((r) => r.id) : [...selected].map(String)

  const sortable = (id: string, label: string, rowHeader = false) => (
    <Table.Column allowsSorting id={id} isRowHeader={rowHeader}>
      {({ sortDirection }) => <Table.SortableColumnHeader sortDirection={sortDirection}>{label}</Table.SortableColumnHeader>}
    </Table.Column>
  )

  const remove = (ids: string[]) => {
    setList((l) => l.filter((u) => !ids.includes(u.id) || u.role === 'Owner'))
    setSelected(new Set())
    toast.success(`${ids.length} user${ids.length > 1 ? 's' : ''} removed`)
  }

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
        <Card.Content className="flex flex-col gap-4">
          <ToggleButtonGroup
            aria-label="Filter by status"
            size="sm"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={[tab]}
            onSelectionChange={(k) => {
              setTab([...k][0] ?? 'all')
              setPage(1)
            }}
            className="self-start"
          >
            {(['all', 'active', 'invited', 'suspended'] as const).map((k, i) => (
              <ToggleButton key={k} id={k}>
                {i > 0 && <ToggleButtonGroup.Separator />}
                <span className="capitalize">{k}</span>
                <span className="ms-1 text-muted tabular-nums">{counts[k]}</span>
              </ToggleButton>
            ))}
          </ToggleButtonGroup>

          <div className="flex flex-wrap items-center gap-2">
            <SearchField
              aria-label="Search users"
              value={query}
              onChange={(v) => {
                setQuery(v)
                setPage(1)
              }}
            >
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input className="w-64" placeholder="Name, email or team" />
                <SearchField.ClearButton />
              </SearchField.Group>
            </SearchField>
            <Select aria-label="Role" className="w-40" value={role} onChange={(k) => setRole(k)}>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {['any', ...ROLES].map((r) => (
                    <ListBox.Item key={r} id={r} textValue={r === 'any' ? 'Any role' : r}>
                      {r === 'any' ? 'Any role' : r}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>
            {selectedIds.length > 0 && (
              <div className="ms-auto flex items-center gap-2" role="toolbar" aria-label="Bulk actions">
                <span className="text-sm text-muted">{selectedIds.length} selected</span>
                <Button size="sm" variant="secondary" onPress={() => toast(`Reminder sent to ${selectedIds.length} people`)}>
                  <Envelope />
                  Send reminder
                </Button>
                <Popconfirm tone="danger" title={`Remove ${selectedIds.length} users?`} description="They lose access immediately. The owner is never removed." confirmLabel="Remove" onConfirm={() => remove(selectedIds)}>
                  <Button size="sm" variant="danger-soft">
                    <TrashBin />
                    Remove
                  </Button>
                </Popconfirm>
              </div>
            )}
          </div>

          <Table variant="secondary">
            <Table.ScrollContainer>
              <Table.Content
                aria-label="Users"
                className="min-w-[760px]"
                selectionMode="multiple"
                selectedKeys={selected}
                onSelectionChange={setSelected}
                sortDescriptor={sort}
                onSortChange={setSort}
                onRowAction={(k) => setDetail(list.find((u) => u.id === k) ?? null)}
              >
                <Table.Header>
                  <Table.Column className="pe-0">
                    <SelectionBox label="Select all users" />
                  </Table.Column>
                  {sortable('name', 'Name', true)}
                  {sortable('role', 'Role')}
                  {sortable('team', 'Team')}
                  {sortable('status', 'Status')}
                  {sortable('lastActive', 'Last active')}
                  <Table.Column>
                    <span className="sr-only">Actions</span>
                  </Table.Column>
                </Table.Header>
                <Table.Body renderEmptyState={() => <Result status="info" title="No users match" description="Try another search or clear the filters." />}>
                  {visible.map((u) => (
                    <Table.Row key={u.id} id={u.id}>
                      <Table.Cell className="pe-0">
                        <SelectionBox label={`Select ${u.name}`} />
                      </Table.Cell>
                      <Table.Cell>
                        <div className="flex items-center gap-3">
                          <Avatar size="sm">
                            <Avatar.Fallback>{u.initials}</Avatar.Fallback>
                          </Avatar>
                          <div className="flex min-w-0 flex-col">
                            <span className="font-medium">{u.name}</span>
                            <span className="truncate text-xs text-muted">{u.email}</span>
                          </div>
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <Chip size="sm" variant="soft" color={u.role === 'Owner' ? 'accent' : 'default'}>
                          {u.role}
                        </Chip>
                      </Table.Cell>
                      <Table.Cell>{u.team}</Table.Cell>
                      <Table.Cell>
                        <StatusDot status={STATUS_KIND[u.status]} label={u.status} size="sm" variant="badge" />
                      </Table.Cell>
                      <Table.Cell className="text-sm text-muted">{relative(u.lastActive)}</Table.Cell>
                      <Table.Cell>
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
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-muted">
              Showing {rows.length ? (current - 1) * PAGE + 1 : 0}–{Math.min(current * PAGE, rows.length)} of {rows.length} · updated {fmtDate(NOW)}
            </span>
            <Pagination size="sm">
              <Pagination.Content>
                <Pagination.Item>
                  <Pagination.Previous aria-label="Previous page" isDisabled={current === 1} onPress={() => setPage(current - 1)}>
                    <Pagination.PreviousIcon />
                  </Pagination.Previous>
                </Pagination.Item>
                {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                  <Pagination.Item key={p}>
                    <Pagination.Link isActive={p === current} onPress={() => setPage(p)}>
                      {p}
                    </Pagination.Link>
                  </Pagination.Item>
                ))}
                <Pagination.Item>
                  <Pagination.Next aria-label="Next page" isDisabled={current === pages} onPress={() => setPage(current + 1)}>
                    <Pagination.NextIcon />
                  </Pagination.Next>
                </Pagination.Item>
              </Pagination.Content>
            </Pagination>
          </div>
        </Card.Content>
      </Card>

      <InviteModal isOpen={inviteOpen} onOpenChange={setInviteOpen} onInvite={(u) => setList((l) => [u, ...l])} />
      <UserDrawer user={detail} onClose={() => setDetail(null)} onOpenProfile={(u) => navigate(`/users/${u.id}`)} />
    </AppLayout>
  )
}
