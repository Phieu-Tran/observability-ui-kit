'use client'

import { useRef, useState, type ReactNode } from 'react'
import { Time } from '@internationalized/date'
import { Button, Description, FieldError, Label, ListBox, Popover, TimeField } from '@heroui/react'
import { Clock } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface TimePreset {
  label: string
  value: Time
}

export interface TimePickerProps extends DomProps {
  label?: ReactNode
  'aria-label'?: string
  value?: Time | null
  defaultValue?: Time | null
  onChange?: (value: Time | null) => void
  /** Minutes between choices in the dropdown (typing accepts any minute). */
  minuteStep?: 1 | 5 | 10 | 15 | 30
  hourCycle?: 12 | 24
  minValue?: Time
  maxValue?: Time
  /** Quick picks above the columns, e.g. Morning 09:00. */
  presets?: TimePreset[]
  description?: ReactNode
  errorMessage?: ReactNode
  isRequired?: boolean
  isDisabled?: boolean
  isInvalid?: boolean
  className?: string
}

const pad = (n: number) => String(n).padStart(2, '0')
const toMinutes = (t: Time) => t.hour * 60 + t.minute

/**
 * HeroUI TimeField (type the time, segment by segment) plus a dropdown of hour and minute columns
 * (AntD TimePicker), with presets, "Now", min/max limits and 12 or 24 hour cycles.
 */
export function TimePicker({
  label,
  'aria-label': ariaLabel,
  value,
  defaultValue = null,
  onChange,
  minuteStep = 5,
  hourCycle = 24,
  minValue,
  maxValue,
  presets,
  description,
  errorMessage,
  isRequired,
  isDisabled,
  isInvalid,
  className,
  ...rest
}: TimePickerProps) {
  const { t } = useKitI18n()
  const [inner, setInner] = useState<Time | null>(defaultValue)
  const v = value !== undefined ? value : inner
  const [open, setOpen] = useState(false)
  const body = useRef<HTMLDivElement>(null)

  const set = (t: Time | null) => {
    if (value === undefined) setInner(t)
    onChange?.(t)
  }

  const outside = (t: Time) => (minValue && toMinutes(t) < toMinutes(minValue)) || (maxValue && toMinutes(t) > toMinutes(maxValue))
  const name = typeof label === 'string' ? label : ariaLabel ?? t('time.time')

  const h12 = hourCycle === 12
  const hours = h12 ? Array.from({ length: 12 }, (_, i) => (i === 0 ? 12 : i)) : Array.from({ length: 24 }, (_, i) => i)
  const minutes = Array.from({ length: 60 / minuteStep }, (_, i) => i * minuteStep)
  const pm = v ? v.hour >= 12 : false
  const to24 = (h: number, isPm: boolean) => (h12 ? (h % 12) + (isPm ? 12 : 0) : h)
  const shownHour = v ? (h12 ? v.hour % 12 || 12 : v.hour) : null

  const hourDisabled = (h: number) => {
    const H = to24(h, pm)
    return outside(new Time(H, 0)) && outside(new Time(H, 59))
  }
  const minuteDisabled = (m: number) => (v ? Boolean(outside(new Time(v.hour, m))) : false)

  const pickHour = (h: number) => set(new Time(to24(h, pm), v?.minute ?? 0))
  const pickMinute = (m: number) => set(new Time(v?.hour ?? (minValue?.hour ?? 9), m))
  const pickPeriod = (isPm: boolean) => v && set(new Time((v.hour % 12) + (isPm ? 12 : 0), v.minute))

  const scrollSelected = () =>
    requestAnimationFrame(() =>
      body.current?.querySelectorAll<HTMLElement>('[data-selected="true"]').forEach((el) => {
        const list = el.closest<HTMLElement>('[data-time-column]')
        if (list) list.scrollTop = el.offsetTop - list.clientHeight / 2 + el.clientHeight / 2
      }),
    )

  const column = (aria: string, items: { id: string; text: string; disabled?: boolean }[], selected: string | null, onPick: (id: string) => void) => (
    <div data-time-column className="max-h-56 w-16 overflow-y-auto p-1 not-last:border-e not-last:border-separator">
      <ListBox
        aria-label={aria}
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={selected ? [selected] : []}
        disabledKeys={items.filter((i) => i.disabled).map((i) => i.id)}
        onSelectionChange={(keys) => {
          const k = keys === 'all' ? undefined : [...keys][0]
          if (k !== undefined) onPick(String(k))
        }}
      >
        {items.map((i) => (
          <ListBox.Item
            key={i.id}
            id={i.id}
            textValue={i.text}
            className="justify-center px-0 text-sm tabular-nums data-[selected=true]:bg-accent-soft data-[selected=true]:font-medium data-[selected=true]:text-accent-soft-foreground"
          >
            {i.text}
          </ListBox.Item>
        ))}
      </ListBox>
    </div>
  )

  return (
    <TimeField {...rest}
      aria-label={label ? undefined : ariaLabel}
      value={v}
      onChange={(t) => set(t ? new Time(t.hour, t.minute) : null)}
      hourCycle={hourCycle}
      granularity="minute"
      minValue={minValue}
      maxValue={maxValue}
      isRequired={isRequired}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
      className={className}
    >
      {label && <Label>{label}</Label>}
      <TimeField.Group>
        <TimeField.Input>{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input>
        {/* HeroUI keeps field adornments click-through; the clock is a real button, like DatePicker.Trigger. */}
        <TimeField.Suffix style={{ pointerEvents: 'auto' }}>
          <Popover
            isOpen={open}
            onOpenChange={(o) => {
              setOpen(o)
              if (o) scrollSelected()
            }}
          >
            <Button isIconOnly size="sm" variant="ghost" aria-label={t('time.choose', { name: name.toLowerCase() })} isDisabled={isDisabled} className="-me-1 size-7 min-w-7">
              <Clock className="size-4" />
            </Button>
            <Popover.Content placement="bottom end">
              <Popover.Dialog aria-label={name} className="p-0">
                <div ref={body} className="flex flex-col">
                  {presets?.length ? (
                    <div className="flex flex-wrap gap-1 border-b border-separator p-2">
                      {presets.map((p) => (
                        <Button
                          key={p.label}
                          size="sm"
                          variant="secondary"
                          isDisabled={Boolean(outside(p.value))}
                          onPress={() => {
                            set(p.value)
                            setOpen(false)
                          }}
                        >
                          {p.label}
                        </Button>
                      ))}
                    </div>
                  ) : null}
                  <div className="flex">
                    {column(
                      t('time.hour'),
                      hours.map((h) => ({ id: String(h), text: pad(h), disabled: hourDisabled(h) })),
                      shownHour === null ? null : String(shownHour),
                      (id) => pickHour(Number(id)),
                    )}
                    {column(
                      t('time.minute'),
                      minutes.map((m) => ({ id: String(m), text: pad(m), disabled: minuteDisabled(m) })),
                      v && v.minute % minuteStep === 0 ? String(v.minute) : null,
                      (id) => pickMinute(Number(id)),
                    )}
                    {h12 &&
                      column(
                        t('time.period'),
                        [
                          { id: 'AM', text: 'AM' },
                          { id: 'PM', text: 'PM' },
                        ],
                        v ? (pm ? 'PM' : 'AM') : null,
                        (id) => pickPeriod(id === 'PM'),
                      )}
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-separator p-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onPress={() => {
                        const d = new Date()
                        const now = new Time(d.getHours(), d.getMinutes())
                        if (!outside(now)) set(now)
                      }}
                    >
                      {t('time.now')}
                    </Button>
                    <Button size="sm" onPress={() => setOpen(false)}>
                      {t('common.done')}
                    </Button>
                  </div>
                </div>
              </Popover.Dialog>
            </Popover.Content>
          </Popover>
        </TimeField.Suffix>
      </TimeField.Group>
      {description && <Description>{description}</Description>}
      <FieldError>{errorMessage}</FieldError>
    </TimeField>
  )
}
