'use client'

import { useState } from 'react'
import { Button, Chip, Disclosure, Input, Label, Modal, Switch, TextField } from '@heroui/react'
import { PaperPlane, Plus, TrashBin } from '@gravity-ui/icons'
import { CopyField } from '../../composites/copy-button/component'
import { JsonViewer } from '../../composites/json-viewer/component'
import { Popconfirm } from '../../composites/popconfirm/component'
import { StatusDot } from '../../composites/status-dot/component'
import { TagsInput } from '../../composites/tags-input/component'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface WebhookDelivery {
  id: string
  event: string
  /** HTTP status the endpoint answered with; 0 for no answer. */
  status: number
  at: Date
  /** Milliseconds. */
  duration?: number
  payload?: unknown
}

export interface Webhook {
  id: string
  url: string
  events: string[]
  enabled: boolean
  /** Signing secret, shown masked. */
  secret: string
  deliveries?: WebhookDelivery[]
}

export interface WebhookListProps extends DomProps {
  webhooks: Webhook[]
  /** Event names people can subscribe to ("invoice.paid"). */
  eventTypes: string[]
  onCreate: (input: { url: string; events: string[] }) => void | Promise<void>
  onToggle: (id: string, enabled: boolean) => void
  onDelete: (id: string) => void
  /** Sends a test event; shows a Send test button. */
  onTest?: (id: string) => void | Promise<void>
  className?: string
}

const ok = (s: number) => s >= 200 && s < 300

/** Webhook endpoints: URL, subscribed events, on/off, signing secret, recent deliveries with their payloads, a test send (Stripe, GitHub, Clerk webhook settings). */
export function WebhookList({ webhooks, eventTypes, onCreate, onToggle, onDelete, onTest, className, ...rest }: WebhookListProps) {
  const { t, ago } = useKitI18n()
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState('')
  const [events, setEvents] = useState<string[]>([])
  const [busy, setBusy] = useState<string | null>(null)
  const validUrl = /^https:\/\/[^\s/$.?#].[^\s]*$/i.test(url.trim())

  return (
    <div {...rest} className={`flex w-full flex-col gap-3 ${className ?? ''}`}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted">{t('hooks.count', { count: webhooks.length })}</span>
        <Button
          size="sm"
          onPress={() => {
            setUrl('')
            setEvents([])
            setOpen(true)
          }}
        >
          <Plus />
          {t('hooks.add')}
        </Button>
      </div>
      <ul className="flex flex-col gap-3" aria-label={t('hooks.list')}>
        {webhooks.map((w) => {
          const last = w.deliveries?.[0]
          const failing = w.enabled && last && !ok(last.status)
          return (
            <li key={w.id} className="flex flex-col gap-3 rounded-2xl border border-separator p-4">
              <div className="flex flex-wrap items-start gap-3">
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="truncate font-mono text-sm">{w.url}</span>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                    <StatusDot size="sm" status={!w.enabled ? 'stopped' : failing ? 'error' : 'success'} label={!w.enabled ? t('hooks.disabled') : failing ? t('hooks.failing') : t('hooks.active')} />
                    {last && <span>{t('hooks.lastDelivery', { when: ago(last.at), status: last.status || '—' })}</span>}
                  </div>
                </div>
                <Switch isSelected={w.enabled} onChange={(v) => onToggle(w.id, v)} aria-label={t('hooks.enable', { url: w.url })}>
                  <Switch.Content>
                    <Switch.Control>
                      <Switch.Thumb />
                    </Switch.Control>
                  </Switch.Content>
                </Switch>
                {onTest && (
                  <Button
                    size="sm"
                    variant="secondary"
                    isPending={busy === w.id}
                    isDisabled={!w.enabled}
                    onPress={async () => {
                      setBusy(w.id)
                      try {
                        await onTest(w.id)
                      } finally {
                        setBusy(null)
                      }
                    }}
                  >
                    <PaperPlane />
                    {t('hooks.test')}
                  </Button>
                )}
                <Popconfirm tone="danger" title={t('hooks.deleteTitle')} description={w.url} confirmLabel={t('hooks.delete')} onConfirm={() => onDelete(w.id)} placement="left">
                  <Button size="sm" variant="ghost" isIconOnly aria-label={t('hooks.deleteUrl', { url: w.url })}>
                    <TrashBin />
                  </Button>
                </Popconfirm>
              </div>
              <div className="flex flex-wrap gap-1">
                {w.events.map((e) => (
                  <Chip key={e} size="sm" variant="soft" className="font-mono">
                    {e}
                  </Chip>
                ))}
              </div>
              <CopyField label={t('hooks.secret')} value={w.secret} secret className="max-w-md" description={t('hooks.secretHelp')} />
              {w.deliveries && w.deliveries.length > 0 && (
                <Disclosure>
                  <Disclosure.Heading>
                    <Button slot="trigger" size="sm" variant="ghost" className="-ms-2">
                      <Disclosure.Indicator />
                      {t('hooks.deliveries', { count: w.deliveries.length })}
                    </Button>
                  </Disclosure.Heading>
                  <Disclosure.Content>
                    <Disclosure.Body>
                      <ul className="flex flex-col divide-y divide-separator rounded-xl border border-separator">
                        {w.deliveries.map((d) => (
                          <li key={d.id}>
                            <Disclosure>
                              <Disclosure.Heading>
                                <Button slot="trigger" variant="ghost" className="h-auto w-full justify-start gap-3 rounded-none px-3 py-2 text-start">
                                  <Chip size="sm" variant="soft" color={ok(d.status) ? 'success' : 'danger'} className="font-mono tabular-nums">
                                    {d.status || 'ERR'}
                                  </Chip>
                                  <span className="min-w-0 flex-1 truncate font-mono text-xs">{d.event}</span>
                                  {d.duration !== undefined && <span className="text-xs text-muted tabular-nums">{d.duration} ms</span>}
                                  <span className="text-xs text-muted">{ago(d.at)}</span>
                                </Button>
                              </Disclosure.Heading>
                              <Disclosure.Content>
                                <Disclosure.Body className="px-3 pb-3">{d.payload !== undefined ? <JsonViewer data={d.payload} rootName="payload" defaultExpandDepth={1} maxHeight={260} /> : <span className="text-xs text-muted">{t('hooks.noPayload')}</span>}</Disclosure.Body>
                              </Disclosure.Content>
                            </Disclosure>
                          </li>
                        ))}
                      </ul>
                    </Disclosure.Body>
                  </Disclosure.Content>
                </Disclosure>
              )}
            </li>
          )
        })}
      </ul>
      <Modal>
        <Modal.Backdrop isOpen={open} onOpenChange={setOpen}>
          <Modal.Container>
            <Modal.Dialog className="sm:max-w-md">
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading>{t('hooks.add')}</Modal.Heading>
              </Modal.Header>
              <form
                onSubmit={async (e) => {
                  e.preventDefault()
                  if (!validUrl || !events.length) return
                  await onCreate({ url: url.trim(), events })
                  setOpen(false)
                }}
              >
                <Modal.Body className="flex flex-col gap-4">
                  <TextField value={url} onChange={setUrl} isRequired isInvalid={url.length > 0 && !validUrl} autoFocus>
                    <Label>{t('hooks.url')}</Label>
                    <Input placeholder="https://example.com/webhooks/acme" inputMode="url" />
                    {url.length > 0 && !validUrl && <p className="text-xs text-danger">{t('hooks.urlInvalid')}</p>}
                  </TextField>
                  <TagsInput label={t('hooks.events')} value={events} onChange={setEvents} suggestions={eventTypes} suggestionsOnly placeholder={t('hooks.eventsPlaceholder')} />
                </Modal.Body>
                <Modal.Footer>
                  <Button slot="close" variant="secondary">
                    {t('keys.cancel')}
                  </Button>
                  <Button type="submit" isDisabled={!validUrl || events.length === 0}>
                    {t('hooks.addShort')}
                  </Button>
                </Modal.Footer>
              </form>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  )
}
