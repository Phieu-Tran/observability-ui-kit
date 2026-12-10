import { useState, type ReactNode } from 'react'
import {
  AlertDialog,
  Avatar,
  Button,
  Card,
  Description,
  FieldError,
  Form,
  Input,
  InputOTP,
  Label,
  ListBox,
  Modal,
  Radio,
  RadioGroup,
  Select,
  Separator,
  Slider,
  Switch,
  Table,
  Tabs,
  TextArea,
  ToggleButton,
  ToggleButtonGroup,
  TextField,
  toast,
} from '@heroui/react'
import { Time } from '@internationalized/date'
import { Key as KeyIcon, Plus, TrashBin } from '@gravity-ui/icons'
import { Cascader } from '../../composites/cascader/component'
import { CodeBlock } from '../../composites/code-block/component'
import { PasswordStrength } from '../../composites/password-strength/component'
import { PhoneInput } from '../../composites/phone-input/component'
import { ThemeSwitcher } from '../../composites/theme-switcher/component'
import { TimePicker } from '../../composites/time-picker/component'
import { SortableList } from '../../composites/sortable-list/component'
import { Transfer } from '../../composites/transfer/component'
import { PageHeader } from '../../blocks/page-header/component'
import { OFFICES, PERMISSIONS, ROLE_DEFAULTS } from '../data/org'
import { me } from '../data/people'
import { ago, relative } from '../data/seed'
import { AppLayout } from '../layout/AppLayout'

/** Two-column settings row (Tabler settings): explanation left, fields right. */
function Section({ title, description, children, footer }: { title: string; description: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <section className="grid gap-4 py-6 first:pt-0 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div className="flex flex-col gap-1">
        <h2 className="font-semibold">{title}</h2>
        <p className="text-sm text-muted">{description}</p>
      </div>
      <div className="flex flex-col gap-4">
        {children}
        {footer && <div className="flex justify-end gap-2">{footer}</div>}
      </div>
    </section>
  )
}

function ToggleRow({ label, description, defaultSelected }: { label: string; description: string; defaultSelected?: boolean }) {
  return (
    <Switch defaultSelected={defaultSelected} className="justify-between">
      <Switch.Content className="w-full justify-between">
        <span className="flex flex-col">
          <span className="text-sm font-medium">{label}</span>
          <span className="text-xs text-muted">{description}</span>
        </span>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
      </Switch.Content>
    </Switch>
  )
}

const TIMEZONES = ['Asia/Ho_Chi_Minh', 'Asia/Singapore', 'Europe/Berlin', 'America/New_York', 'UTC']

function General() {
  return (
    <Form
      onSubmit={(e) => {
        e.preventDefault()
        toast.success('Profile saved')
      }}
    >
      <Section title="Profile" description="How you appear to teammates in comments, alerts and on-call schedules." footer={<Button type="submit">Save changes</Button>}>
        <div className="flex items-center gap-4">
          <Avatar size="lg">
            <Avatar.Fallback>{me.initials}</Avatar.Fallback>
          </Avatar>
          <Button size="sm" variant="secondary">
            Change photo
          </Button>
          <Button size="sm" variant="ghost">
            Remove
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="name" defaultValue={me.name} isRequired>
            <Label>Full name</Label>
            <Input />
            <FieldError />
          </TextField>
          <TextField name="title" defaultValue={me.title}>
            <Label>Job title</Label>
            <Input />
          </TextField>
        </div>
        <TextField name="email" type="email" defaultValue={me.email} isRequired>
          <Label>Email</Label>
          <Input />
          <Description>We send alerts and invoices here.</Description>
          <FieldError />
        </TextField>
        <PhoneInput defaultValue={{ country: 'VN', number: '912 345 678' }} description="Used for on-call SMS and voice escalation." />
        <TextField name="bio" defaultValue="SRE lead. I like quiet pagers.">
          <Label>Bio</Label>
          <TextArea rows={3} />
        </TextField>
        <div className="grid gap-4 sm:grid-cols-2">
          <Cascader label="Office" options={OFFICES} defaultValue={['vn', 'hcm', 'd1']} showSearch fullWidth description="Shown on your profile and used for on-call hand-offs." />
          <Select defaultValue="Asia/Ho_Chi_Minh" fullWidth>
            <Label>Time zone</Label>
            <Select.Trigger>
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                {TIMEZONES.map((t) => (
                  <ListBox.Item key={t} id={t} textValue={t}>
                    {t}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>
        </div>
      </Section>
    </Form>
  )
}

function QuietHours() {
  const [on, setOn] = useState(true)
  const [from, setFrom] = useState<Time | null>(new Time(22, 0))
  const [to, setTo] = useState<Time | null>(new Time(7, 0))
  return (
    <Section title="Quiet hours" description="Hold non-critical notifications overnight. Critical pages always ring when you are on call.">
      <Switch isSelected={on} onChange={setOn} className="justify-between">
        <Switch.Content className="w-full justify-between">
          <span className="flex flex-col">
            <span className="text-sm font-medium">Hold notifications</span>
            <span className="text-xs text-muted">{on && from && to ? `Every day from ${from.toString().slice(0, 5)} to ${to.toString().slice(0, 5)}` : 'Off'}</span>
          </span>
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
        </Switch.Content>
      </Switch>
      <div className="flex flex-wrap gap-4">
        <TimePicker label="From" value={from} onChange={setFrom} minuteStep={15} isDisabled={!on} className="w-40" />
        <TimePicker label="Until" value={to} onChange={setTo} minuteStep={15} isDisabled={!on} className="w-40" />
      </div>
    </Section>
  )
}

const ESCALATION = [
  { id: 'primary', name: 'Primary on-call', who: 'Mai Tran this week', channel: 'Push + SMS' },
  { id: 'secondary', name: 'Secondary on-call', who: 'Duc Do this week', channel: 'Push + SMS' },
  { id: 'lead', name: 'Team lead', who: 'Linh Bui', channel: 'Phone call' },
  { id: 'director', name: 'Engineering director', who: 'Huy Tanaka', channel: 'Phone call' },
]

function Escalation() {
  const [list, setList] = useState(ESCALATION)
  return (
    <Section
      title="Escalation order"
      description="Who gets paged when an alert is not acknowledged. Drag the handles, or focus one and use Space and the arrow keys."
      footer={<Button onPress={() => toast.success('Escalation order saved')}>Save order</Button>}
    >
      <SortableList
        aria-label="Escalation order"
        items={list}
        getKey={(x) => x.id}
        getLabel={(x) => x.name}
        onReorder={setList}
        render={(x, { index }) => (
          <div className="flex items-center gap-3">
            <span className="w-16 shrink-0 text-xs font-medium text-muted tabular-nums">{index === 0 ? 'At once' : `+${index * 10} min`}</span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-medium">{x.name}</span>
              <span className="truncate text-xs text-muted">
                {x.who} · {x.channel}
              </span>
            </span>
          </div>
        )}
      />
    </Section>
  )
}

function Notifications() {
  return (
    <>
      <Section title="Channels" description="Where Acme reaches you.">
        <ToggleRow label="Email" description="Alerts, mentions and weekly digest" defaultSelected />
        <ToggleRow label="SMS" description="Critical alerts only, when you are on call" defaultSelected />
        <ToggleRow label="Slack" description="#incidents and direct messages" />
        <ToggleRow label="Push" description="Mobile app notifications" defaultSelected />
      </Section>
      <Separator />
      <QuietHours />
      <Separator />
      <Escalation />
      <Separator />
      <Section title="Weekly digest" description="A summary of incidents, deploys and SLOs.">
        <RadioGroup defaultValue="monday" name="digest">
          <Label>Send the digest</Label>
          {[
            ['monday', 'Every Monday morning', 'Start the week with last week’s numbers'],
            ['friday', 'Every Friday afternoon', 'Wrap up the week'],
            ['never', 'Never', 'You can still open it in the app'],
          ].map(([v, l, d]) => (
            <Radio key={v} value={v}>
              <Radio.Content>
                <Radio.Control>
                  <Radio.Indicator />
                </Radio.Control>
                {l}
              </Radio.Content>
              <Description>{d}</Description>
            </Radio>
          ))}
        </RadioGroup>
      </Section>
    </>
  )
}

function Security() {
  const [twoFa, setTwoFa] = useState(false)
  const [setup, setSetup] = useState(false)
  const [sessions, setSessions] = useState([
    { id: 's1', device: 'Chrome on Windows', place: 'Ho Chi Minh City', last: ago(1), current: true },
    { id: 's2', device: 'Safari on iPhone', place: 'Ho Chi Minh City', last: ago(180) },
    { id: 's3', device: 'Firefox on Linux', place: 'Singapore', last: ago(60 * 50) },
  ])
  return (
    <>
      <Section title="Password" description="Use at least 12 characters with mixed case, a number and a symbol." footer={<Button onPress={() => toast.success('Password updated')}>Update password</Button>}>
        <TextField type="password" className="max-w-sm">
          <Label>Current password</Label>
          <Input autoComplete="current-password" />
        </TextField>
        <PasswordStrength label="New password" />
      </Section>
      <Separator />
      <Section title="Two-step verification" description="Require a code from your authenticator app at sign-in.">
        <Switch isSelected={twoFa} onChange={(v) => (v ? setSetup(true) : setTwoFa(false))}>
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            {twoFa ? 'Enabled' : 'Disabled'}
          </Switch.Content>
        </Switch>
        <Modal>
          <Modal.Backdrop isOpen={setup} onOpenChange={setSetup}>
            <Modal.Container>
              <Modal.Dialog className="sm:max-w-sm">
                <Modal.CloseTrigger />
                <Modal.Header>
                  <Modal.Heading>Set up authenticator</Modal.Heading>
                </Modal.Header>
                <Modal.Body className="flex flex-col gap-4">
                  <p className="text-sm text-muted">Add this key to your authenticator app, then enter the 6-digit code it shows.</p>
                  <CodeBlock code="JBSW Y3DP EHPK 3PXP" />
                  <InputOTP
                    maxLength={6}
                    aria-label="Verification code"
                    onComplete={() => {
                      setTwoFa(true)
                      setSetup(false)
                      toast.success('Two-step verification is on')
                    }}
                  >
                    <InputOTP.Group>
                      {[0, 1, 2].map((i) => (
                        <InputOTP.Slot key={i} index={i} />
                      ))}
                    </InputOTP.Group>
                    <InputOTP.Separator />
                    <InputOTP.Group>
                      {[3, 4, 5].map((i) => (
                        <InputOTP.Slot key={i} index={i} />
                      ))}
                    </InputOTP.Group>
                  </InputOTP>
                </Modal.Body>
              </Modal.Dialog>
            </Modal.Container>
          </Modal.Backdrop>
        </Modal>
      </Section>
      <Separator />
      <Section title="Sessions" description="Devices signed in to your account.">
        <ul className="flex flex-col divide-y divide-separator rounded-xl border border-separator">
          {sessions.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex flex-col">
                <span className="text-sm font-medium">
                  {s.device} {s.current && <span className="text-xs text-success">· this device</span>}
                </span>
                <span className="text-xs text-muted">
                  {s.place} · {relative(s.last)}
                </span>
              </div>
              {!s.current && (
                <Button size="sm" variant="ghost" onPress={() => setSessions((l) => l.filter((x) => x.id !== s.id))}>
                  Sign out
                </Button>
              )}
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}

function Appearance() {
  return (
    <Section title="Theme" description="HeroUI default theme in light or dark, or follow your system.">
      <ThemeSwitcher variant="segmented" size="md" />
      <Slider defaultValue={14} minValue={12} maxValue={18} step={1} className="max-w-xs" formatOptions={{ style: 'unit', unit: 'pixel' }}>
        <Label>Chart label size</Label>
        <Slider.Output />
        <Slider.Track>
          <Slider.Fill />
          <Slider.Thumb />
        </Slider.Track>
      </Slider>
      <ToggleRow label="Compact tables" description="Smaller rows in logs, traces and users" />
      <ToggleRow label="Reduce motion" description="Turn off count-up and chart transitions" />
    </Section>
  )
}

function ApiKeys() {
  const [keys, setKeys] = useState([
    { id: 'k1', name: 'CI pipeline', prefix: 'acme_live_7f3a', created: ago(60 * 24 * 40), used: ago(12) },
    { id: 'k2', name: 'Grafana bridge', prefix: 'acme_live_19c0', created: ago(60 * 24 * 120), used: ago(60 * 3) },
  ])
  return (
    <Section title="API keys" description="Keys act on behalf of the workspace. Treat them like passwords.">
      <div className="flex justify-end">
        <Button
          size="sm"
          onPress={() => {
            setKeys((k) => [...k, { id: `k${k.length + 1}`, name: 'New key', prefix: `acme_live_${Math.random().toString(16).slice(2, 6)}`, created: ago(0), used: ago(0) }])
            toast.success('Key created — copy it now, it is shown once')
          }}
        >
          <Plus />
          Create key
        </Button>
      </div>
      <Table variant="secondary">
        <Table.ScrollContainer>
          <Table.Content aria-label="API keys" className="min-w-[520px]">
            <Table.Header>
              <Table.Column isRowHeader>Name</Table.Column>
              <Table.Column>Key</Table.Column>
              <Table.Column>Last used</Table.Column>
              <Table.Column>
                <span className="sr-only">Actions</span>
              </Table.Column>
            </Table.Header>
            <Table.Body>
              {keys.map((k) => (
                <Table.Row key={k.id} id={k.id}>
                  <Table.Cell>
                    <span className="flex items-center gap-2">
                      <KeyIcon className="size-4 text-muted" />
                      {k.name}
                    </span>
                  </Table.Cell>
                  <Table.Cell className="font-mono text-xs">{k.prefix}••••••••</Table.Cell>
                  <Table.Cell className="text-sm text-muted">{relative(k.used)}</Table.Cell>
                  <Table.Cell>
                    <Button isIconOnly size="sm" variant="ghost" aria-label={`Revoke ${k.name}`} onPress={() => setKeys((l) => l.filter((x) => x.id !== k.id))}>
                      <TrashBin />
                    </Button>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
      <CodeBlock title="Example request" language="bash" code={`curl https://api.acme.io/v1/metrics \\\n  -H "Authorization: Bearer $ACME_API_KEY" \\\n  -d 'query=avg(http_p95{service="checkout"})'`} />
    </Section>
  )
}

function Danger() {
  return (
    <Section title="Delete workspace" description="Removes all dashboards, logs, alert rules and members. This cannot be undone.">
      <AlertDialog>
        <Button variant="danger" className="self-start">
          <TrashBin />
          Delete workspace
        </Button>
        <AlertDialog.Backdrop>
          <AlertDialog.Container>
            <AlertDialog.Dialog className="sm:max-w-[420px]">
              <AlertDialog.CloseTrigger />
              <AlertDialog.Header>
                <AlertDialog.Icon status="danger" />
                <AlertDialog.Heading>Delete the Acme workspace?</AlertDialog.Heading>
              </AlertDialog.Header>
              <AlertDialog.Body>
                <p>48 members lose access and 400 days of telemetry are erased.</p>
              </AlertDialog.Body>
              <AlertDialog.Footer>
                <Button slot="close" variant="tertiary">
                  Cancel
                </Button>
                <Button slot="close" variant="danger" onPress={() => toast.danger('Demo only: the workspace was not deleted')}>
                  Delete workspace
                </Button>
              </AlertDialog.Footer>
            </AlertDialog.Dialog>
          </AlertDialog.Container>
        </AlertDialog.Backdrop>
      </AlertDialog>
    </Section>
  )
}

function Roles() {
  const [role, setRole] = useState<keyof typeof ROLE_DEFAULTS>('Editor')
  const [grants, setGrants] = useState(ROLE_DEFAULTS)
  return (
    <Section
      title="Role permissions"
      description="What each role can do in this workspace. Owners can do everything; paying invoices stays with Owners."
      footer={
        <>
          <Button variant="secondary" onPress={() => setGrants((g) => ({ ...g, [role]: ROLE_DEFAULTS[role] }))}>
            Reset {role}
          </Button>
          <Button onPress={() => toast.success(`${role} permissions saved`)}>Save</Button>
        </>
      }
    >
      <ToggleButtonGroup aria-label="Role" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[role]} onSelectionChange={(k) => setRole([...k][0] as keyof typeof ROLE_DEFAULTS)}>
        {(Object.keys(ROLE_DEFAULTS) as (keyof typeof ROLE_DEFAULTS)[]).map((r, i) => (
          <ToggleButton key={r} id={r}>
            {i > 0 && <ToggleButtonGroup.Separator />}
            {r}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <Transfer
        key={role}
        dataSource={PERMISSIONS}
        targetKeys={grants[role]}
        onChange={(keys) => setGrants((g) => ({ ...g, [role]: keys }))}
        titles={['Not allowed', `${role} can`]}
        listNames={['Not allowed', `${role} permissions`]}
        showSearch
        listHeight={280}
      />
    </Section>
  )
}

const TABS = [
  { id: 'general', label: 'General', C: General },
  { id: 'notifications', label: 'Notifications', C: Notifications },
  { id: 'security', label: 'Security', C: Security },
  { id: 'roles', label: 'Roles', C: Roles },
  { id: 'appearance', label: 'Appearance', C: Appearance },
  { id: 'api', label: 'API keys', C: ApiKeys },
  { id: 'danger', label: 'Danger zone', C: Danger },
]

export function Settings() {
  return (
    <AppLayout crumbs={[{ label: 'Admin' }, { label: 'Settings' }]}>
      <PageHeader pretitle="Admin" title="Settings" description="Your account and the Acme workspace." />
      <Card>
        <Card.Content>
          <Tabs defaultSelectedKey="general" orientation="vertical" className="flex flex-col gap-6 md:flex-row">
            <Tabs.ListContainer className="md:w-48 md:shrink-0">
              <Tabs.List aria-label="Settings sections">
                {TABS.map((t) => (
                  <Tabs.Tab key={t.id} id={t.id}>
                    {t.label}
                    <Tabs.Indicator />
                  </Tabs.Tab>
                ))}
              </Tabs.List>
            </Tabs.ListContainer>
            {TABS.map((t) => (
              <Tabs.Panel key={t.id} id={t.id} className="min-w-0 flex-1">
                <t.C />
              </Tabs.Panel>
            ))}
          </Tabs>
        </Card.Content>
      </Card>
    </AppLayout>
  )
}
