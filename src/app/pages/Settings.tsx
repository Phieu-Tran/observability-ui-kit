import { useState } from 'react'
import {
  AlertDialog,
  Button,
  Card,
  Chip,
  Description,
  FieldError,
  Form,
  Input,
  InputOTP,
  Label,
  Link,
  ListBox,
  Modal,
  Select,
  Separator,
  Switch,
  Tabs,
  TextArea,
  TextField,
  toast,
} from '@heroui/react'
import { Time } from '@internationalized/date'
import { Display, Smartphone, TrashBin } from '@gravity-ui/icons'
import { Cascader } from '../../composites/cascader/component'
import { CodeBlock } from '../../composites/code-block/component'
import { PasswordStrength } from '../../composites/password-strength/component'
import { PhoneInput } from '../../composites/phone-input/component'
import { ThemeSwitcher } from '../../composites/theme-switcher/component'
import { CellGroup, CellSelect, CellSlider, CellSwitch } from '../../composites/cell/component'
import { InlineSelect } from '../../composites/inline-select/component'
import { ItemCard, ItemCardGroup } from '../../composites/item-card/component'
import { TimePicker } from '../../composites/time-picker/component'
import { SortableList } from '../../composites/sortable-list/component'
import { AvatarUpload } from '../../composites/avatar-upload/component'
import { QRCode } from '../../composites/qr-code/component'
import { TagsInput } from '../../composites/tags-input/component'
import { ApiKeys as ApiKeysBlock } from '../../blocks/api-keys/component'
import { NotificationPreferences } from '../../blocks/notification-preferences/component'
import { RolePermissions, type PermissionGroup } from '../../blocks/role-permissions/component'
import { WebhookList } from '../../blocks/webhook-list/component'
import { DEMO_CHANNELS, DEMO_EVENTS, DEMO_HOOKS, DEMO_KEYS, DEMO_PREF_EVENTS, DEMO_PREFS, DEMO_SCOPES } from '../../blocks/_demo/admin'
import { PageHeader } from '../../blocks/page-header/component'
import { SettingRow, SettingsSection } from '../../blocks/settings-section/component'
import { OFFICES, PERMISSIONS, ROLE_DEFAULTS } from '../data/org'
import { me } from '../data/people'
import { ago, relative } from '../data/seed'
import { useWide } from '../useWide'
import { AppLayout } from '../layout/AppLayout'

const TIMEZONES = ['Asia/Ho_Chi_Minh', 'Asia/Singapore', 'Europe/Berlin', 'America/New_York', 'UTC']

function ProfilePhoto() {
  const [url, setUrl] = useState<string | undefined>()
  return (
    <AvatarUpload
      label="Profile photo"
      description="JPG, PNG or GIF up to 10 MB. You can crop it before it is saved."
      value={url}
      fallback={me.initials}
      onChange={(_blob, next) => {
        if (url) URL.revokeObjectURL(url)
        setUrl(next)
        toast.success('Photo updated')
      }}
      onRemove={() => setUrl(undefined)}
      onError={(m) => toast.danger(m)}
    />
  )
}

function General() {
  return (
    <Form
      onSubmit={(e) => {
        e.preventDefault()
        toast.success('Profile saved')
      }}
    >
      <SettingsSection title="Profile" description="How you appear to teammates in comments, alerts and on-call schedules." footer={<Button type="submit">Save changes</Button>}>
        <ProfilePhoto />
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
      </SettingsSection>
    </Form>
  )
}

function QuietHours() {
  const [on, setOn] = useState(true)
  const [from, setFrom] = useState<Time | null>(new Time(22, 0))
  const [to, setTo] = useState<Time | null>(new Time(7, 0))
  return (
    <SettingsSection title="Quiet hours" description="Hold non-critical notifications overnight. Critical pages always ring when you are on call.">
      <SettingRow label="Hold notifications" description={on && from && to ? `Every day from ${from.toString().slice(0, 5)} to ${to.toString().slice(0, 5)}` : 'Off'} isSelected={on} onChange={setOn} />
      <div className="flex flex-wrap gap-4">
        <TimePicker label="From" value={from} onChange={setFrom} minuteStep={15} isDisabled={!on} className="w-40" />
        <TimePicker label="Until" value={to} onChange={setTo} minuteStep={15} isDisabled={!on} className="w-40" />
      </div>
    </SettingsSection>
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
    <SettingsSection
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
    </SettingsSection>
  )
}

function ChannelMatrix() {
  const [value, setValue] = useState(DEMO_PREFS)
  return (
    <SettingsSection
      stacked
      title="What reaches you, and where"
      description="Pick a channel for each kind of event. New sign-ins always reach you by email."
      footer={<Button onPress={() => toast.success('Notification settings saved')}>Save</Button>}
    >
      <NotificationPreferences events={DEMO_PREF_EVENTS} channels={[...DEMO_CHANNELS, { id: 'sms', label: 'SMS', unavailable: 'Add a phone number in General' }]} value={value} onChange={setValue} required={{ login: ['email'] }} />
    </SettingsSection>
  )
}

function Notifications() {
  return (
    <>
      <ChannelMatrix />
      <Separator />
      <QuietHours />
      <Separator />
      <Escalation />
      <Separator />
      <SettingsSection title="Weekly digest" description="A summary of incidents, deploys and SLOs.">
        {/* The choice reads as a sentence: InlineSelect keeps the setting in words instead of a form. */}
        <p className="text-sm">
          Send me the digest{' '}
          <InlineSelect
            aria-label="Digest day"
            name="digest"
            defaultValue="monday"
            options={[
              { id: 'monday', label: 'every Monday morning', description: 'Start the week with last week’s numbers' },
              { id: 'friday', label: 'every Friday afternoon', description: 'Wrap up the week' },
              { id: 'never', label: 'never', description: 'You can still open it in the app' },
            ]}
          />{' '}
          by{' '}
          <InlineSelect
            aria-label="Digest channels"
            name="digest-channel"
            selectionMode="multiple"
            placeholder="no channel"
            defaultValue={['email']}
            options={[
              { id: 'email', label: 'email' },
              { id: 'slack', label: 'Slack' },
              { id: 'app', label: 'in-app message' },
            ]}
          />
          .
        </p>
      </SettingsSection>
    </>
  )
}

function SignInDomains() {
  const [domains, setDomains] = useState(['acme.io', 'acme.dev'])
  return (
    <SettingsSection title="Sign-in domains" description="People with an email at these domains can join the workspace without an invite." footer={<Button onPress={() => toast.success('Domains saved')}>Save domains</Button>}>
      <TagsInput
        label="Allowed domains"
        value={domains}
        onChange={setDomains}
        lowercase
        separators={[',', ' ']}
        validate={(d) => (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d) ? true : `“${d}” is not a domain name.`)}
        description="Press Enter or a comma after each domain."
      />
    </SettingsSection>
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
      <SettingsSection title="Password" description="Use at least 12 characters with mixed case, a number and a symbol." footer={<Button onPress={() => toast.success('Password updated')}>Update password</Button>}>
        <TextField type="password" className="max-w-sm">
          <Label>Current password</Label>
          <Input autoComplete="current-password" />
        </TextField>
        <PasswordStrength label="New password" />
      </SettingsSection>
      <Separator />
      <SettingsSection title="Two-step verification" description="Require a code from your authenticator app at sign-in.">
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
                  <p className="text-sm text-muted">Scan the code with your authenticator app, or type the key, then enter the 6-digit code it shows.</p>
                  <QRCode value={`otpauth://totp/Acme:${me.email}?secret=JBSWY3DPEHPK3PXP&issuer=Acme`} size={168} label="QR code for your authenticator app" className="self-center" />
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
      </SettingsSection>
      <Separator />
      <SignInDomains />
      <Separator />
      <SettingsSection
        title="Sessions"
        description="Devices signed in to your account."
        footer={
          sessions.length > 1 && (
            <Button
              variant="secondary"
              onPress={() => {
                setSessions((l) => l.filter((x) => x.current))
                toast.success('Signed out on all other devices')
              }}
            >
              Sign out all other devices
            </Button>
          )
        }
      >
        <ItemCardGroup aria-label="Signed-in devices">
          {sessions.map((s) => (
            <ItemCard
              key={s.id}
              variant="secondary"
              icon={s.device.includes('iPhone') ? <Smartphone /> : <Display />}
              title={s.device}
              description={`${s.place} · ${relative(s.last)}`}
              action={
                s.current ? (
                  <Chip size="sm" variant="soft" color="success">
                    This device
                  </Chip>
                ) : (
                  <Button size="sm" variant="tertiary" onPress={() => setSessions((l) => l.filter((x) => x.id !== s.id))}>
                    Sign out
                  </Button>
                )
              }
            />
          ))}
        </ItemCardGroup>
      </SettingsSection>
    </>
  )
}

function Appearance() {
  return (
    <SettingsSection title="Theme" description="HeroUI default theme in light or dark, or follow your system.">
      <ThemeSwitcher variant="segmented" size="md" />
      {/* iOS-style rows: each row is one control, the group draws one surface with hairlines. */}
      <CellGroup title="Display" description="Saved for this browser." variant="secondary" className="max-w-xl">
        <CellSelect
          label="Start page"
          description="What opens after you sign in"
          defaultValue="overview"
          options={[
            { id: 'overview', label: 'Overview' },
            { id: 'observability', label: 'Observability' },
            { id: 'tasks', label: 'My tasks' },
          ]}
        />
        <CellSlider label="Chart text size" minValue={0.8} maxValue={1.4} step={0.1} defaultValue={1} formatOptions={{ style: 'percent' }} onChangeEnd={(v) => toast(`Chart text at ${Math.round(v * 100)}%`)} />
        <CellSwitch label="Compact tables" description="Smaller rows in logs, traces and users" />
        <CellSwitch label="Reduce motion" description="Turn off count-up, rolling numbers and chart transitions" />
      </CellGroup>
    </SettingsSection>
  )
}

const DAY = 86400000

function ApiKeys() {
  const [keys, setKeys] = useState(DEMO_KEYS)
  const [hooks, setHooks] = useState(DEMO_HOOKS)
  return (
    <>
      <SettingsSection stacked title="API keys" description="Keys act on behalf of the workspace. Treat them like passwords, and give each one only the permissions it needs.">
        <ApiKeysBlock
          keys={keys}
          scopes={DEMO_SCOPES}
          onCreate={async ({ name, scopes, expiresInDays }) => {
            const secret = `acme_live_${Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')}`
            await new Promise((r) => setTimeout(r, 300))
            setKeys((k) => [...k, { id: secret.slice(-8), name, prefix: secret.slice(0, 14), scopes, created: new Date(), expires: expiresInDays ? new Date(Date.now() + expiresInDays * DAY) : undefined }])
            return { secret }
          }}
          onRevoke={(id) => {
            setKeys((k) => k.filter((x) => x.id !== id))
            toast('Key revoked')
          }}
        />
        <CodeBlock title="Example request" language="bash" code={`curl https://api.acme.io/v1/metrics \\\n  -H "Authorization: Bearer $ACME_API_KEY" \\\n  -d 'query=avg(http_p95{service="checkout"})'`} />
      </SettingsSection>
      <Separator />
      <SettingsSection stacked title="Webhooks" description="Acme sends a signed POST to these addresses when events happen.">
        <WebhookList
          webhooks={hooks}
          eventTypes={DEMO_EVENTS}
          onCreate={({ url, events }) => setHooks((h) => [...h, { id: String(Date.now()), url, events, enabled: true, secret: `whsec_${Math.random().toString(16).slice(2, 18)}` }])}
          onToggle={(id, enabled) => setHooks((h) => h.map((w) => (w.id === id ? { ...w, enabled } : w)))}
          onDelete={(id) => setHooks((h) => h.filter((w) => w.id !== id))}
          onTest={async (id) => {
            await new Promise((r) => setTimeout(r, 500))
            setHooks((h) => h.map((w) => (w.id === id ? { ...w, deliveries: [{ id: String(Date.now()), event: 'ping', status: 200, at: new Date(), duration: 96, payload: { type: 'ping', workspace: 'acme' } }, ...(w.deliveries ?? [])] } : w)))
            toast.success('Test event sent')
          }}
        />
      </SettingsSection>
    </>
  )
}

function Danger() {
  return (
    <SettingsSection tone="danger" title="Delete workspace" description="Removes all dashboards, logs, alert rules and members. This cannot be undone.">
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
    </SettingsSection>
  )
}

const PERMISSION_GROUPS: PermissionGroup[] = [
  { id: 'data', label: 'Data', permissions: PERMISSIONS.filter((p) => /^(dash|logs|traces)\./.test(p.key)).map((p) => ({ id: p.key, label: p.title, description: p.description })) },
  { id: 'alerts', label: 'Alerts and status', permissions: PERMISSIONS.filter((p) => /^(alerts|status)\./.test(p.key)).map((p) => ({ id: p.key, label: p.title, description: p.description })) },
  { id: 'workspace', label: 'Workspace', permissions: PERMISSIONS.filter((p) => /^(members|billing)\./.test(p.key)).map((p) => ({ id: p.key, label: p.title, description: p.description })) },
]

function Roles() {
  const [grants, setGrants] = useState<Record<string, string[]>>(ROLE_DEFAULTS)
  return (
    <SettingsSection
      stacked
      title="Role permissions"
      description="What each role can do in this workspace. Owners can do everything; paying invoices stays with Owners."
      footer={
        <>
          <Button variant="secondary" onPress={() => setGrants(ROLE_DEFAULTS)}>
            Reset to defaults
          </Button>
          <Button onPress={() => toast.success('Role permissions saved')}>Save</Button>
        </>
      }
    >
      <RolePermissions
        groups={PERMISSION_GROUPS}
        roles={[
          { id: 'Owner', label: 'Owner', locked: true, members: 1 },
          { id: 'Admin', label: 'Admin', members: 4 },
          { id: 'Editor', label: 'Editor', members: 18 },
          { id: 'Viewer', label: 'Viewer', members: 25 },
        ]}
        value={grants}
        onChange={(v) => setGrants({ ...v, Admin: (v.Admin ?? []).filter((k) => k !== 'billing.pay'), Editor: (v.Editor ?? []).filter((k) => k !== 'billing.pay'), Viewer: (v.Viewer ?? []).filter((k) => k !== 'billing.pay') })}
      />
    </SettingsSection>
  )
}

/** How long the audit log is kept and where a copy goes; reading it has its own page. */
function AuditTab() {
  const [copy, setCopy] = useState({ siem: true, archive: false })
  return (
    <>
      <SettingsSection
        title="Audit log"
        description="Who changed what, who signed in, and open sessions are on their own page."
      >
        <Link href="/audit" className="self-start text-sm">
          Open Audit & access
        </Link>
      </SettingsSection>
      <Separator />
      <SettingsSection title="Keep and copy" description="Shortening the time deletes older events for good.">
        <CellGroup title="Audit events" variant="secondary" className="max-w-xl">
          <CellSelect
            label="Keep events for"
            defaultValue="400"
            options={[
              { id: '90', label: '90 days' },
              { id: '365', label: '1 year' },
              { id: '400', label: '400 days' },
            ]}
            onChange={() => toast.success('Retention updated')}
          />
          <CellSwitch label="Send to the SIEM" description="syslog over TLS, siem.acme.io:6514" isSelected={copy.siem} onChange={(v) => setCopy((c) => ({ ...c, siem: v }))} />
          <CellSwitch label="Archive to object storage" description="One JSON file per hour, write once" isSelected={copy.archive} onChange={(v) => setCopy((c) => ({ ...c, archive: v }))} />
        </CellGroup>
      </SettingsSection>
    </>
  )
}

const TABS = [
  { id: 'general', label: 'General', C: General },
  { id: 'notifications', label: 'Notifications', C: Notifications },
  { id: 'security', label: 'Security', C: Security },
  { id: 'roles', label: 'Roles', C: Roles },
  { id: 'appearance', label: 'Appearance', C: Appearance },
  { id: 'api', label: 'API and webhooks', C: ApiKeys },
  { id: 'audit', label: 'Audit log', C: AuditTab },
  { id: 'danger', label: 'Danger zone', C: Danger },
]

export function Settings() {
  const wide = useWide()
  return (
    <AppLayout crumbs={[{ label: 'Admin' }, { label: 'Settings' }]}>
      <PageHeader pretitle="Admin" title="Settings" description="Your account and the Acme workspace." />
      <Card>
        <Card.Content>
          {/* Vertical rail on desktop; a horizontal, scrolling tab row on phones. */}
          <Tabs defaultSelectedKey="general" orientation={wide ? 'vertical' : 'horizontal'} className="flex min-w-0 flex-col gap-6 md:flex-row">
            <Tabs.ListContainer className="min-w-0 md:w-48 md:shrink-0">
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
