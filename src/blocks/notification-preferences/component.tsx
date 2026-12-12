'use client'

import { Fragment, type ReactNode } from 'react'
import { Checkbox, Switch } from '@heroui/react'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface NotificationEventType {
  id: string
  label: string
  description?: string
  /** Rows with the same category sit under one heading. */
  category?: string
}

export interface NotificationChannel {
  id: string
  label: string
  icon?: ReactNode
  /** Not set up yet (no phone number): the column is greyed out with this reason. */
  unavailable?: string
}

export interface NotificationPreferencesProps extends DomProps {
  events: NotificationEventType[]
  channels: NotificationChannel[]
  /** Channel ids that are on, per event id. */
  value: Record<string, string[]>
  onChange: (value: Record<string, string[]>) => void
  /** Channels that cannot be turned off for an event (security email). */
  required?: Record<string, string[]>
  /** Master switches over each channel column. Default true. */
  channelSwitches?: boolean
  className?: string
}

/** Which events reach people on which channel: a matrix of events by email, push, in-app, SMS…, with a switch for a whole channel and events that must stay on (GitHub, Linear, Slack notification settings). */
export function NotificationPreferences({ events, channels, value, onChange, required = {}, channelSwitches = true, className, ...rest }: NotificationPreferencesProps) {
  const { t } = useKitI18n()
  const on = (e: string, c: string) => (required[e] ?? []).includes(c) || (value[e] ?? []).includes(c)
  const locked = (e: string, c: string) => (required[e] ?? []).includes(c)
  const toggle = (e: string, c: string, v: boolean) => {
    const cur = new Set(value[e] ?? [])
    if (v) cur.add(c)
    else cur.delete(c)
    onChange({ ...value, [e]: channels.map((x) => x.id).filter((x) => cur.has(x)) })
  }
  const setChannel = (c: string, v: boolean) => {
    const next = { ...value }
    for (const e of events) {
      const cur = new Set(next[e.id] ?? [])
      if (v) cur.add(c)
      else if (!locked(e.id, c)) cur.delete(c)
      next[e.id] = channels.map((x) => x.id).filter((x) => cur.has(x))
    }
    onChange(next)
  }
  const categories = [...new Set(events.map((e) => e.category ?? ''))]
  return (
    <div {...rest} className={`w-full overflow-x-auto rounded-2xl border border-separator ${className ?? ''}`}>
      <table className="w-full border-collapse text-sm" aria-label={t('prefs.label')}>
        <thead className="bg-surface-secondary">
          <tr>
            <th scope="col" className="sticky start-0 z-[1] min-w-56 bg-surface-secondary px-4 py-3 text-start text-xs font-medium text-muted">
              {t('prefs.event')}
            </th>
            {channels.map((c) => {
              const count = events.filter((e) => on(e.id, c.id)).length
              return (
                <th key={c.id} scope="col" className="min-w-24 px-3 py-3 text-center align-bottom">
                  <span className="flex flex-col items-center gap-1.5">
                    <span className={`flex items-center gap-1.5 text-sm font-semibold ${c.unavailable ? 'text-muted' : ''}`}>
                      {c.icon && (
                        <span className="size-4 [&>svg]:size-4" aria-hidden>
                          {c.icon}
                        </span>
                      )}
                      {c.label}
                    </span>
                    {c.unavailable ? (
                      <span className="max-w-28 text-xs font-normal text-muted">{c.unavailable}</span>
                    ) : (
                      channelSwitches && (
                        <Switch size="sm" aria-label={t('prefs.allFor', { channel: c.label })} isSelected={count === events.length} onChange={(v) => setChannel(c.id, v)}>
                          <Switch.Content>
                            <Switch.Control>
                              <Switch.Thumb />
                            </Switch.Control>
                          </Switch.Content>
                        </Switch>
                      )
                    )}
                  </span>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {categories.map((cat) => (
            <Fragment key={cat || '_'}>
              {cat && (
                <tr className="border-t border-separator bg-surface-secondary">
                  <th scope="rowgroup" colSpan={channels.length + 1} className="px-4 py-2 text-start text-xs font-semibold">
                    {cat}
                  </th>
                </tr>
              )}
              {events
                .filter((e) => (e.category ?? '') === cat)
                .map((e) => (
                  <tr key={e.id} className="border-t border-separator">
                    <th scope="row" className="sticky start-0 z-[1] bg-surface px-4 py-2.5 text-start font-normal">
                      <span className="flex flex-col">
                        <span>{e.label}</span>
                        {e.description && <span className="text-xs text-muted">{e.description}</span>}
                      </span>
                    </th>
                    {channels.map((c) => (
                      <td key={c.id} className="px-3 py-2.5 text-center">
                        <Checkbox
                          aria-label={t('prefs.cell', { event: e.label, channel: c.label })}
                          isSelected={!c.unavailable && on(e.id, c.id)}
                          isDisabled={Boolean(c.unavailable) || locked(e.id, c.id)}
                          onChange={(v) => toggle(e.id, c.id, v)}
                          className="justify-center"
                        >
                          <Checkbox.Content>
                            <Checkbox.Control>
                              <Checkbox.Indicator />
                            </Checkbox.Control>
                          </Checkbox.Content>
                        </Checkbox>
                        {locked(e.id, c.id) && <span className="sr-only">{t('prefs.required')}</span>}
                      </td>
                    ))}
                  </tr>
                ))}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  )
}
