// Alertmanager silences: the editor (also used by one-click Ack) and the list with expire / recreate.
import { useState } from 'react'
import type { Key } from '@heroui/react'
import { Button, Chip, Form, Input, Label, ListBox, Modal, Select, Tag, TagGroup, TextArea, TextField, ToggleButton, ToggleButtonGroup } from '@heroui/react'
import { DataTable } from '../../../../blocks/data-table/component'
import { StatusDot } from '../../../../composites/status-dot/component'
import type { AmAlert, Matcher, Silence } from '../../../data/alertmanager'
import { NOW } from '../../../data/seed'
import { PAL } from '../../../palette'

export const ME = 'Mai Tran'

/** Does a label set match every matcher (equal / not equal, plain / regex)? */
export function matches(labels: Record<string, string>, ms: Matcher[]) {
  return ms.every((m) => {
    const v = labels[m.name] ?? ''
    const hit = m.isRegex ? new RegExp(`^(?:${m.value})$`).test(v) : v === m.value
    return m.isEqual ? hit : !hit
  })
}

export const matcherText = (m: Matcher) => `${m.name}${m.isEqual ? '' : '!'}${m.isRegex ? '=~' : '='}"${m.value}"`

/** "in 42 m", "42 m ago", "in 9 h". */
export function rel(iso: string, now = NOW.getTime()) {
  const d = Math.round((new Date(iso).getTime() - now) / 60_000)
  const a = Math.abs(d)
  const t = a < 60 ? `${a} m` : a < 24 * 60 ? `${Math.floor(a / 60)} h${a % 60 ? ` ${a % 60} m` : ''}` : `${Math.floor(a / 1440)} d`
  return d >= 0 ? `in ${t}` : `${t} ago`
}

function MatcherPills({ ms }: { ms: Matcher[] }) {
  return (
    <span className="flex flex-wrap gap-1">
      {ms.map((m) => (
        <Chip key={matcherText(m)} size="sm" variant="soft" className="font-mono text-[11px]">
          {matcherText(m)}
        </Chip>
      ))}
    </span>
  )
}

const DURATIONS = [
  { id: '60', label: '1 hour' },
  { id: '120', label: '2 hours' },
  { id: '240', label: '4 hours' },
  { id: '1440', label: '1 day' },
]

/** New silence: matchers (from the group you pressed), how long, why. Shows how many alerts it will mute. */
export function SilenceModal({ isOpen, onOpenChange, initial, alerts, onCreate }: { isOpen: boolean; onOpenChange: (o: boolean) => void; initial: Matcher[]; alerts: AmAlert[]; onCreate: (s: Silence) => void }) {
  const [ms, setMs] = useState<Matcher[]>(initial)
  const [draft, setDraft] = useState('')
  const [dur, setDur] = useState<Key | null>('120')
  const [comment, setComment] = useState('')
  const [shownFor, setShownFor] = useState(initial)
  // Reset when opened for another group.
  if (shownFor !== initial) {
    setShownFor(initial)
    setMs(initial)
    setComment('')
  }
  const affected = ms.length ? alerts.filter((a) => matches(a.labels, ms)).length : 0
  const add = () => {
    const m = draft.match(/^\s*([a-zA-Z_]\w*)\s*(!?=~?)\s*"?([^"]*)"?\s*$/)
    if (!m) return
    setMs((l) => [...l, { name: m[1], value: m[3], isRegex: m[2].includes('~'), isEqual: !m[2].startsWith('!') }])
    setDraft('')
  }
  return (
    <Modal>
      <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-lg">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>New silence</Modal.Heading>
            </Modal.Header>
            <Form
              onSubmit={(e) => {
                e.preventDefault()
                const minutes = Number(dur ?? 120)
                onCreate({
                  id: `s${Date.now().toString(16)}`,
                  matchers: ms,
                  startsAt: NOW.toISOString(),
                  endsAt: new Date(NOW.getTime() + minutes * 60_000).toISOString(),
                  createdBy: ME,
                  comment: comment || 'Silenced from the alert list',
                  status: { state: 'active' },
                })
                onOpenChange(false)
              }}
            >
              <Modal.Body className="flex flex-col gap-4">
                <TagGroup aria-label="Matchers" onRemove={(keys) => setMs((l) => l.filter((m) => !keys.has(matcherText(m))))} className="flex flex-col gap-2">
                  <Label>Matchers</Label>
                  <TagGroup.List className="flex flex-wrap gap-1" renderEmptyState={() => <span className="text-sm text-muted">No matcher yet: add one below.</span>}>
                    {ms.map((m) => (
                      <Tag key={matcherText(m)} id={matcherText(m)} textValue={matcherText(m)} className="font-mono text-xs">
                        {matcherText(m)}
                        <Tag.RemoveButton />
                      </Tag>
                    ))}
                  </TagGroup.List>
                </TagGroup>
                <div className="flex items-end gap-2">
                  <TextField className="flex-1" value={draft} onChange={setDraft} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), add())}>
                    <Label>Add a matcher</Label>
                    <Input placeholder='instance=~"sgp-pg-.*"' className="font-mono" />
                  </TextField>
                  <Button variant="secondary" onPress={add} isDisabled={!draft.trim()}>
                    Add
                  </Button>
                </div>
                <Select value={dur} onChange={setDur} className="w-48">
                  <Label>For</Label>
                  <Select.Trigger>
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      {DURATIONS.map((d) => (
                        <ListBox.Item key={d.id} id={d.id} textValue={d.label}>
                          {d.label}
                          <ListBox.ItemIndicator />
                        </ListBox.Item>
                      ))}
                    </ListBox>
                  </Select.Popover>
                </Select>
                <TextField value={comment} onChange={setComment}>
                  <Label>Why</Label>
                  <TextArea placeholder="Ticket, maintenance window, what you are doing about it" rows={2} />
                </TextField>
                <p className="text-sm text-muted" aria-live="polite">
                  {ms.length ? `Mutes ${affected} alert${affected === 1 ? '' : 's'} firing now, and any that match later. Created by ${ME}.` : 'Add at least one matcher.'}
                </p>
              </Modal.Body>
              <Modal.Footer>
                <Button slot="close" variant="secondary">
                  Cancel
                </Button>
                <Button type="submit" isDisabled={!ms.length}>
                  Create silence
                </Button>
              </Modal.Footer>
            </Form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}

const STATE = { active: { dot: PAL.okDot, label: 'Active' }, pending: { dot: 'offline', label: 'Scheduled' }, expired: { dot: 'offline', label: 'Expired' } } as const

/** Silences by state; an active one can be expired, an expired one recreated. */
export function SilenceTable({ silences, alerts, onExpire, onRecreate }: { silences: Silence[]; alerts: AmAlert[]; onExpire: (id: string) => void; onRecreate: (s: Silence) => void }) {
  const [state, setState] = useState<Silence['status']['state']>('active')
  const count = (s: Silence['status']['state']) => silences.filter((x) => x.status.state === s).length
  const rows = silences.filter((s) => s.status.state === state)
  return (
    <DataTable
      aria-label="Silences"
      rows={rows}
      getRowId={(s) => s.id}
      getRowLabel={(s) => s.comment}
      minWidth={820}
      defaultSort={{ column: 'when', direction: state === 'expired' ? 'descending' : 'ascending' }}
      toolbar={
        <ToggleButtonGroup aria-label="Silence state" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[state]} onSelectionChange={(k) => setState([...k][0] as Silence['status']['state'])}>
          {(['active', 'pending', 'expired'] as const).map((s, i) => (
            <ToggleButton key={s} id={s}>
              {i > 0 && <ToggleButtonGroup.Separator />}
              {STATE[s].label} <span className="text-muted tabular-nums">{count(s)}</span>
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      }
      emptyState={<p className="p-6 text-center text-sm text-muted">No {STATE[state].label.toLowerCase()} silences.</p>}
      columns={[
        { id: 'state', header: 'State', cell: (s) => <StatusDot status={STATE[s.status.state].dot} label={STATE[s.status.state].label} size="sm" pulse={false} /> },
        { id: 'matchers', header: 'Matchers', isRowHeader: true, cell: (s) => <MatcherPills ms={s.matchers} /> },
        {
          id: 'why',
          header: 'Why',
          cell: (s) => (
            <span className="flex flex-col">
              <span className="text-sm">{s.comment}</span>
              <span className="text-xs text-muted">{s.createdBy}</span>
            </span>
          ),
        },
        {
          id: 'when',
          header: 'When',
          sortValue: (s) => new Date(s.status.state === 'pending' ? s.startsAt : s.endsAt).getTime(),
          cell: (s) => <span className="text-sm tabular-nums">{s.status.state === 'pending' ? `starts ${rel(s.startsAt)}` : s.status.state === 'active' ? `ends ${rel(s.endsAt)}` : `ended ${rel(s.endsAt)}`}</span>,
        },
        { id: 'mutes', header: 'Mutes', align: 'end', sortValue: (s) => alerts.filter((a) => matches(a.labels, s.matchers)).length, cell: (s) => <span className="tabular-nums">{s.status.state === 'expired' ? '–' : alerts.filter((a) => matches(a.labels, s.matchers)).length}</span> },
        {
          id: 'act',
          header: 'Actions',
          hideHeader: true,
          align: 'end',
          cell: (s) =>
            s.status.state === 'expired' ? (
              <Button size="sm" variant="ghost" onPress={() => onRecreate(s)}>
                Recreate
              </Button>
            ) : (
              <Button size="sm" variant="ghost" onPress={() => onExpire(s.id)}>
                Expire
              </Button>
            ),
        },
      ]}
    />
  )
}
