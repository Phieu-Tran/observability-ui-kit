'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, Header, ListBox, Popover, SearchField, ToggleButton, ToggleButtonGroup } from '@heroui/react'
import { ChevronDown } from '@gravity-ui/icons'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'
import { SERVICE_CATEGORIES, ServiceLogo, serviceInfo, type ServiceCategory } from '../service-logo/component'

export interface ServicePickerOption {
  /** The job or service name ("postgres", "ingress-nginx"); the logo and the group come from it. */
  id: string
  /** Shown instead of the id ("PostgreSQL"). Default: the known service's name, or the id. */
  label?: string
  /** Targets or instances of this service. */
  count?: number
  /** How many of them have a problem (down, firing); those services come first and show it. */
  problems?: number
}

export interface ServicePickerProps extends DomProps {
  options: ServicePickerOption[]
  /** The picked service; null for every service. */
  value: string | null
  onChange: (id: string | null) => void
  'aria-label': string
  /** Services shown as buttons before the rest moves into the "more" list (the picked one is always shown). Default 5. */
  maxVisible?: number
  /** problems: services with problems first, then the biggest (default) · none: keep your order. */
  sort?: 'problems' | 'none'
  /** Label and count of the "every service" button. */
  allLabel?: string
  allCount?: number
  className?: string
}

const ALL = '__all'

/**
 * Pick one service out of many (Prometheus jobs, exporters, technologies): the few that matter as buttons with their
 * logo, the rest in a searchable list grouped by kind (databases, messaging, web…). Replaces a row of tabs that has to
 * scroll sideways once there are more than a handful.
 */
export function ServicePicker({ options, value, onChange, 'aria-label': ariaLabel, maxVisible = 5, sort = 'problems', allLabel, allCount, className, ...rest }: ServicePickerProps) {
  const { t, number } = useKitI18n()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  // A known service's name ("PostgreSQL"), unless two options are the same service (ingress-nginx, nginx-vts): then their ids.
  const labelOf = useMemo(() => {
    const seen = new Map<string, number>()
    options.forEach((o) => seen.set(serviceInfo(o.id).id, (seen.get(serviceInfo(o.id).id) ?? 0) + 1))
    return (o: ServicePickerOption) => o.label ?? ((seen.get(serviceInfo(o.id).id) ?? 0) > 1 ? o.id : serviceInfo(o.id).label)
  }, [options])

  // As many buttons as the row has room for (about 9rem each, after "all" and "more"), never more than maxVisible.
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const el = box.current
    if (!el) return
    setWidth(el.clientWidth)
    const ro = new ResizeObserver(() => setWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const fit = width ? Math.max(0, Math.min(maxVisible, Math.floor((width - 250) / 144))) : maxVisible

  const ordered = useMemo(() => (sort === 'problems' ? [...options].sort((a, b) => (b.problems ?? 0) - (a.problems ?? 0) || (b.count ?? 0) - (a.count ?? 0)) : options), [options, sort])
  const visible = useMemo(() => {
    const top = ordered.slice(0, fit)
    const picked = value ? ordered.find((o) => o.id === value) : undefined
    // The picked service is always a button, even when the row only has room for "all" and "more".
    return picked && !top.includes(picked) ? [...top.slice(0, Math.max(0, fit - 1)), picked] : top
  }, [ordered, fit, value])
  const hidden = ordered.length - visible.length

  // The services behind "more", grouped by kind; a search looks through every service.
  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const by = new Map<ServiceCategory, ServicePickerOption[]>()
    ordered
      .filter((o) => (needle ? `${o.id} ${labelOf(o)}`.toLowerCase().includes(needle) : !visible.includes(o)))
      .forEach((o) => {
        const c = serviceInfo(o.id).category
        by.set(c, [...(by.get(c) ?? []), o])
      })
    return SERVICE_CATEGORIES.filter((c) => by.has(c)).map((c) => ({ category: c, items: by.get(c)! }))
  }, [ordered, q, labelOf, visible])

  const counts = (o: ServicePickerOption) => (
    <>
      {o.count !== undefined && <span className="text-muted tabular-nums">{number(o.count)}</span>}
      {Boolean(o.problems) && <span className="sr-only">, {t('servicePicker.problems', { count: number(o.problems!) })}</span>}
    </>
  )
  const pick = (id: string | null) => {
    onChange(id)
    setOpen(false)
    setQ('')
  }

  return (
    <div {...rest} ref={box} className={['flex w-full min-w-0 items-center gap-2', className].filter(Boolean).join(' ')}>
      <ToggleButtonGroup aria-label={ariaLabel} size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[value ?? ALL]} onSelectionChange={(k) => onChange(String([...k][0]) === ALL ? null : String([...k][0]))} className="min-w-0">
        <ToggleButton id={ALL}>
          {allLabel ?? t('servicePicker.all')}
          {allCount !== undefined && <span className="text-muted tabular-nums">{number(allCount)}</span>}
        </ToggleButton>
        {visible.map((o) => (
          <ToggleButton key={o.id} id={o.id}>
            <ToggleButtonGroup.Separator />
            <ServiceLogo name={o.id} size="sm" />
            {o.problems ? <span className="size-1.5 shrink-0 rounded-full bg-danger" aria-hidden /> : null}
            <span className="max-w-40 truncate">{labelOf(o)}</span>
            {counts(o)}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {hidden > 0 && (
        <Popover isOpen={open} onOpenChange={setOpen}>
          <Button size="sm" variant="secondary" aria-label={t('servicePicker.moreLabel', { count: number(hidden) })}>
            {t('servicePicker.more', { count: number(hidden) })}
            <ChevronDown />
          </Button>
          <Popover.Content placement="bottom end" className="w-80 max-w-[calc(100vw-2rem)]">
            <Popover.Dialog aria-label={ariaLabel} className="flex flex-col gap-2 p-3">
              <SearchField aria-label={t('servicePicker.search')} value={q} onChange={setQ} autoFocus>
                <SearchField.Group>
                  <SearchField.SearchIcon />
                  <SearchField.Input placeholder={t('servicePicker.search')} />
                  <SearchField.ClearButton />
                </SearchField.Group>
              </SearchField>
              {groups.length ? (
                // The scroll box stays inside the popover and inside the window; rows keep their full width.
                <div className="-mx-1 max-h-[min(18rem,45vh)] overflow-y-auto overscroll-contain px-1">
                <ListBox aria-label={ariaLabel} selectionMode="single" selectedKeys={value ? [value] : []} onAction={(k) => pick(String(k))} className="w-full p-0">
                  {groups.map((g) => (
                    <ListBox.Section key={g.category}>
                      <Header>{t(`service.category.${g.category}`)}</Header>
                      {g.items.map((o) => (
                        <ListBox.Item key={o.id} id={o.id} textValue={labelOf(o)}>
                          <span className="flex w-full items-center gap-2">
                            <ServiceLogo name={o.id} size="sm" />
                            <span className="truncate">{labelOf(o)}</span>
                            {labelOf(o) !== o.id && <span className="truncate font-mono text-xs text-muted">{o.id}</span>}
                            <span className="ms-auto flex items-center gap-2 text-xs">
                              {Boolean(o.problems) && <span className="font-medium text-danger tabular-nums">{t('servicePicker.problems', { count: number(o.problems!) })}</span>}
                              {o.count !== undefined && <span className="text-muted tabular-nums">{number(o.count)}</span>}
                            </span>
                          </span>
                          <ListBox.ItemIndicator />
                        </ListBox.Item>
                      ))}
                    </ListBox.Section>
                  ))}
                </ListBox>
                </div>
              ) : (
                <p role="status" className="px-2 py-3 text-sm text-muted">
                  {t('servicePicker.none', { query: q.trim() })}
                </p>
              )}
            </Popover.Dialog>
          </Popover.Content>
        </Popover>
      )}
    </div>
  )
}
