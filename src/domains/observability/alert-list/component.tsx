'use client'

import type { ReactNode } from 'react'
import { Alert, Button, Checkbox, CheckboxGroup, Chip, Dropdown, Label, Link, ListBox, NumberField, Radio, RadioGroup, Select } from '@heroui/react'
import { BellSlash } from '@gravity-ui/icons'
import { Popconfirm } from '../../../composites/popconfirm/component'
import type { DomProps } from '../../../composites/_dom/dom'

export type AlertSeverity = 'critical' | 'warning' | 'info'

export interface AlertItemData {
  id: string
  title: string
  description: string
  severity: AlertSeverity
  service: string
  firedAt: Date
  state: 'firing' | 'acknowledged' | 'resolved'
  rule: string
  /** Link to the incident this alert belongs to. */
  incidentHref?: string
}

const STATUS = { critical: 'danger', warning: 'warning', info: 'accent' } as const
const ago = (d: Date, now = Date.now()) => {
  const m = Math.round((now - d.getTime()) / 60000)
  return m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`
}

/** One alert as a HeroUI Alert with acknowledge, silence (for a duration) and resolve (with a confirm). */
export function AlertItem({ alert: a, onChange, now }: { alert: AlertItemData; onChange: (a: AlertItemData) => void; now?: number }) {
  return (
    <Alert status={a.state === 'resolved' ? 'success' : STATUS[a.severity]} className="flex-wrap">
      <Alert.Indicator />
      {/* The basis lets the actions wrap under the text on narrow screens instead of squeezing it. */}
      <Alert.Content className="min-w-0 basis-56">
        <Alert.Title className="flex flex-wrap items-center gap-2">
          {a.title}
          <Chip size="sm" variant="soft">
            {a.service}
          </Chip>
          {a.state === 'acknowledged' && (
            <Chip size="sm" variant="soft" color="accent">
              acknowledged
            </Chip>
          )}
        </Alert.Title>
        <Alert.Description>
          {a.description}
          <span className="mt-1 block font-mono text-xs text-muted">
            {a.rule} · fired {ago(a.firedAt, now)}
          </span>
          {a.incidentHref && (
            <Link href={a.incidentHref} className="mt-1 text-sm">
              Open incident
            </Link>
          )}
        </Alert.Description>
      </Alert.Content>
      {a.state !== 'resolved' && (
        <div className="ms-auto flex shrink-0 flex-wrap gap-2">
          {a.state === 'firing' && (
            <Button size="sm" variant="tertiary" onPress={() => onChange({ ...a, state: 'acknowledged' })}>
              Acknowledge
            </Button>
          )}
          <Dropdown>
            <Button size="sm" variant="ghost" aria-label={`Silence ${a.title}`}>
              <BellSlash />
              Silence
            </Button>
            <Dropdown.Popover>
              <Dropdown.Menu aria-label="Silence for" onAction={() => onChange({ ...a, state: 'acknowledged' })}>
                {['15 minutes', '1 hour', '4 hours', '1 day'].map((d) => (
                  <Dropdown.Item key={d} id={d} textValue={d}>
                    <Label>{d}</Label>
                  </Dropdown.Item>
                ))}
              </Dropdown.Menu>
            </Dropdown.Popover>
          </Dropdown>
          <Popconfirm title="Resolve this alert?" description="It reopens if the condition is still true." confirmLabel="Resolve" onConfirm={() => onChange({ ...a, state: 'resolved' })}>
            <Button size="sm" variant="ghost">
              Resolve
            </Button>
          </Popconfirm>
        </div>
      )}
    </Alert>
  )
}

/**
 * Alert triage (Grafana / PagerDuty alert list): firing first, then acknowledged, then resolved; each with
 * actions. Pair it with Tabs for the three states, and AlertRuleForm to create rules.
 */
export function AlertList({ alerts, onChange, empty = 'Nothing here. Quiet pagers.', now }: { alerts: AlertItemData[]; onChange: (a: AlertItemData) => void; empty?: ReactNode; now?: number }) {
  const rank = { firing: 0, acknowledged: 1, resolved: 2 }
  const sev = { critical: 0, warning: 1, info: 2 }
  const sorted = [...alerts].sort((a, b) => rank[a.state] - rank[b.state] || sev[a.severity] - sev[b.severity] || b.firedAt.getTime() - a.firedAt.getTime())
  if (!sorted.length) return <p className="py-8 text-center text-sm text-muted">{empty}</p>
  return (
    <ul className="flex flex-col gap-3" aria-label="Alerts">
      {sorted.map((a) => (
        <li key={a.id}>
          <AlertItem alert={a} onChange={onChange} now={now} />
        </li>
      ))}
    </ul>
  )
}

export interface AlertRule {
  metric: string
  op: '>' | '>=' | '<' | '<='
  threshold: number
  window: string
  severity: AlertSeverity
  channels: string[]
}

export interface AlertRuleFormProps extends DomProps {
  value: AlertRule
  onChange: (rule: AlertRule) => void
  metrics?: string[]
  windows?: string[]
  channels?: [id: string, label: string][]
}

/**
 * The body of an alert rule editor: metric, condition, threshold, "for at least", severity and channels,
 * with a live one-line summary ("error_rate > 5 for 5m → critical"). Put it in a Modal or a page.
 */
export function AlertRuleForm({
  value,
  onChange,
  metrics = ['error_rate', 'p95_latency', 'cpu_used', 'disk_used', 'cert_days_left'],
  windows = ['1m', '5m', '10m', '15m', '1h'],
  channels = [
    ['pager', 'On-call pager'],
    ['slack', 'Slack #incidents'],
    ['email', 'Email'],
  ],
  ...rest
}: AlertRuleFormProps) {
  const set = (p: Partial<AlertRule>) => onChange({ ...value, ...p })
  const sel = (label: string, v: string, opts: string[], on: (x: string) => void) => (
    <Select value={v} onChange={(k) => k && on(String(k))} fullWidth>
      <Label>{label}</Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {opts.map((o) => (
            <ListBox.Item key={o} id={o} textValue={o}>
              {o}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  )
  return (
    <div {...rest} className="flex flex-col gap-4">
      <div className="grid grid-cols-[2fr_1fr] gap-3">
        {sel('Metric', value.metric, metrics, (metric) => set({ metric }))}
        {sel('Condition', value.op, ['>', '>=', '<', '<='], (op) => set({ op: op as AlertRule['op'] }))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <NumberField value={value.threshold} onChange={(threshold) => set({ threshold })} minValue={0}>
          <Label>Threshold</Label>
          <NumberField.Group>
            <NumberField.DecrementButton />
            <NumberField.Input />
            <NumberField.IncrementButton />
          </NumberField.Group>
        </NumberField>
        {sel('For at least', value.window, windows, (window) => set({ window }))}
      </div>
      <RadioGroup value={value.severity} onChange={(v) => set({ severity: v as AlertSeverity })} orientation="horizontal">
        <Label>Severity</Label>
        {(['critical', 'warning', 'info'] as const).map((s) => (
          <Radio key={s} value={s}>
            <Radio.Content>
              <Radio.Control>
                <Radio.Indicator />
              </Radio.Control>
              <span className="capitalize">{s}</span>
            </Radio.Content>
          </Radio>
        ))}
      </RadioGroup>
      <CheckboxGroup value={value.channels} onChange={(c) => set({ channels: c })}>
        <Label>Notify</Label>
        {channels.map(([v, l]) => (
          <Checkbox key={v} value={v}>
            <Checkbox.Content>
              <Checkbox.Control>
                <Checkbox.Indicator />
              </Checkbox.Control>
              {l}
            </Checkbox.Content>
          </Checkbox>
        ))}
      </CheckboxGroup>
      <p className="rounded-lg bg-surface-secondary px-3 py-2 font-mono text-xs" aria-live="polite">
        {value.metric} {value.op} {value.threshold} for {value.window} → {value.severity}
        {value.channels.length ? ` · ${value.channels.join(', ')}` : ' · nobody notified'}
      </p>
    </div>
  )
}
