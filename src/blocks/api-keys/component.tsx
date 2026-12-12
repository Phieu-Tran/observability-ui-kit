'use client'

import { useState } from 'react'
import { Alert, Button, Checkbox, CheckboxGroup, Chip, Input, Label, ListBox, Modal, Select, TextField } from '@heroui/react'
import { Key, Plus, TrashBin } from '@gravity-ui/icons'
import { CopyField } from '../../composites/copy-button/component'
import { Popconfirm } from '../../composites/popconfirm/component'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface ApiKey {
  id: string
  name: string
  /** The start of the key, safe to show ("acme_live_7f3a"). */
  prefix: string
  scopes: string[]
  created: Date
  lastUsed?: Date
  expires?: Date
}

export interface ApiScope {
  id: string
  label: string
  description?: string
}

export interface ApiKeysProps extends DomProps {
  keys: ApiKey[]
  /** Permissions a key can have. */
  scopes: ApiScope[]
  /** Create a key on the server and return its full secret (shown once). */
  onCreate: (input: { name: string; scopes: string[]; expiresInDays: number | null }) => Promise<{ secret: string }>
  onRevoke: (id: string) => void | Promise<void>
  /** Days offered for expiry; null is "never". */
  expiryOptions?: (number | null)[]
  className?: string
}

/** API keys of a workspace or account: list with scopes and last use, create with scopes and expiry, the secret shown once with Copy, revoke with a confirmation (Stripe, GitHub, OpenAI key pages). */
export function ApiKeys({ keys, scopes, onCreate, onRevoke, expiryOptions = [30, 90, 365, null], className, ...rest }: ApiKeysProps) {
  const { t, date, ago } = useKitI18n()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [chosen, setChosen] = useState<string[]>([])
  const [expiry, setExpiry] = useState<string>(String(expiryOptions[0] ?? 'never'))
  const [secret, setSecret] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const reset = () => {
    setName('')
    setChosen([])
    setSecret(null)
    setError(null)
    setExpiry(String(expiryOptions[0] ?? 'never'))
  }
  const create = async () => {
    setBusy(true)
    setError(null)
    try {
      const r = await onCreate({ name: name.trim(), scopes: chosen, expiresInDays: expiry === 'never' ? null : Number(expiry) })
      setSecret(r.secret)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }
  const label = (id: string) => scopes.find((s) => s.id === id)?.label ?? id
  const soon = (d?: Date) => d && d.getTime() - Date.now() < 14 * 86400000

  return (
    <div {...rest} className={`flex w-full flex-col gap-3 ${className ?? ''}`}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted">{t('keys.count', { count: keys.length })}</span>
        <Button
          size="sm"
          onPress={() => {
            reset()
            setOpen(true)
          }}
        >
          <Plus />
          {t('keys.create')}
        </Button>
      </div>
      {keys.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-separator p-6 text-center text-sm text-muted">{t('keys.empty')}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-separator rounded-2xl border border-separator" aria-label={t('keys.list')}>
          {keys.map((k) => (
            <li key={k.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-default text-muted" aria-hidden>
                <Key />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium">{k.name}</span>
                  <code className="rounded-md bg-default px-1.5 font-mono text-xs text-muted">{k.prefix}••••</code>
                </div>
                <div className="flex flex-wrap gap-1">
                  {k.scopes.map((s) => (
                    <Chip key={s} size="sm" variant="soft">
                      {label(s)}
                    </Chip>
                  ))}
                </div>
                <span className="text-xs text-muted">
                  {t('keys.created', { date: date(k.created) })} · {k.lastUsed ? t('keys.used', { when: ago(k.lastUsed) }) : t('keys.neverUsed')}
                  {' · '}
                  <span className={soon(k.expires) ? 'text-warning' : undefined}>{k.expires ? t('keys.expires', { date: date(k.expires) }) : t('keys.noExpiry')}</span>
                </span>
              </div>
              <Popconfirm tone="danger" title={t('keys.revokeTitle', { name: k.name })} description={t('keys.revokeBody')} confirmLabel={t('keys.revoke')} onConfirm={() => onRevoke(k.id)} placement="left">
                <Button size="sm" variant="ghost" isIconOnly aria-label={t('keys.revokeName', { name: k.name })}>
                  <TrashBin />
                </Button>
              </Popconfirm>
            </li>
          ))}
        </ul>
      )}
      <Modal>
        <Modal.Backdrop isOpen={open} onOpenChange={setOpen}>
          <Modal.Container>
            <Modal.Dialog className="sm:max-w-md">
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading>{secret ? t('keys.createdTitle') : t('keys.create')}</Modal.Heading>
              </Modal.Header>
              {secret ? (
                <>
                  <Modal.Body className="flex flex-col gap-3">
                    <Alert status="warning">
                      <Alert.Indicator />
                      <Alert.Content>
                        <Alert.Title>{t('keys.onceTitle')}</Alert.Title>
                        <Alert.Description>{t('keys.onceBody')}</Alert.Description>
                      </Alert.Content>
                    </Alert>
                    <CopyField label={name || t('keys.secret')} value={secret} />
                  </Modal.Body>
                  <Modal.Footer>
                    <Button slot="close">{t('keys.done')}</Button>
                  </Modal.Footer>
                </>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    void create()
                  }}
                >
                  <Modal.Body className="flex flex-col gap-4">
                    <TextField value={name} onChange={setName} isRequired autoFocus>
                      <Label>{t('keys.name')}</Label>
                      <Input placeholder={t('keys.namePlaceholder')} />
                    </TextField>
                    <CheckboxGroup value={chosen} onChange={setChosen} isRequired>
                      <Label>{t('keys.scopes')}</Label>
                      {scopes.map((s) => (
                        <Checkbox key={s.id} value={s.id}>
                          <Checkbox.Content>
                            <Checkbox.Control>
                              <Checkbox.Indicator />
                            </Checkbox.Control>
                            <span className="flex flex-col">
                              <span>{s.label}</span>
                              {s.description && <span className="text-xs text-muted">{s.description}</span>}
                            </span>
                          </Checkbox.Content>
                        </Checkbox>
                      ))}
                    </CheckboxGroup>
                    <Select selectedKey={expiry} onSelectionChange={(k) => setExpiry(String(k))}>
                      <Label>{t('keys.expiry')}</Label>
                      <Select.Trigger>
                        <Select.Value />
                        <Select.Indicator />
                      </Select.Trigger>
                      <Select.Popover>
                        <ListBox>
                          {expiryOptions.map((d) => (
                            <ListBox.Item key={String(d ?? 'never')} id={String(d ?? 'never')} textValue={d ? t('keys.days', { count: d }) : t('keys.never')}>
                              {d ? t('keys.days', { count: d }) : t('keys.never')}
                              <ListBox.ItemIndicator />
                            </ListBox.Item>
                          ))}
                        </ListBox>
                      </Select.Popover>
                    </Select>
                    {error && (
                      <p role="alert" className="text-sm text-danger">
                        {error}
                      </p>
                    )}
                  </Modal.Body>
                  <Modal.Footer>
                    <Button slot="close" variant="secondary">
                      {t('keys.cancel')}
                    </Button>
                    <Button type="submit" isPending={busy} isDisabled={!name.trim() || chosen.length === 0}>
                      {t('keys.createShort')}
                    </Button>
                  </Modal.Footer>
                </form>
              )}
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  )
}
