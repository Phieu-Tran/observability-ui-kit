'use client'

import { Button, Dropdown, Label, ListBox, Select, ToggleButton, ToggleButtonGroup } from '@heroui/react'
import { CalendarDate, today as todayIn, getLocalTimeZone } from '@internationalized/date'
import { ArrowsRotateRight } from '@gravity-ui/icons'
import { DateRangeFilter, type DateRange } from '../../../composites/date-range-filter/component'
import type { DomProps } from '../../../composites/_dom/dom'
import { useKitI18n, type KitMessageKey } from '../../../composites/_i18n/i18n'

/** The quick ranges observability tools agree on. */
export const QUICK_RANGES = ['15m', '30m', '1h', '6h', '24h', '7d', '14d'] as const
export type QuickRange = (typeof QUICK_RANGES)[number]
export const RANGE_TITLE: Record<QuickRange, string> = {
  '15m': 'Last 15 minutes',
  '30m': 'Last 30 minutes',
  '1h': 'Last hour',
  '6h': 'Last 6 hours',
  '24h': 'Last 24 hours',
  '7d': 'Last 7 days',
  '14d': 'Last 14 days',
}

export const REFRESH = ['off', '10s', '30s', '1m', '5m'] as const
export type Refresh = (typeof REFRESH)[number]

export interface TimeRangePickerProps<R extends string = QuickRange> extends DomProps {
  value: R
  onChange: (r: R) => void
  /** Quick ranges to offer, short label → spoken title. */
  ranges?: readonly R[]
  titles?: Record<R, string>
  refresh?: Refresh
  onRefreshChange?: (r: Refresh) => void
  /** A custom date range; choosing a quick range clears it. */
  custom?: DateRange | null
  onCustomChange?: (r: DateRange | null) => void
  /** "Today" for the custom range calendar (defaults to the real date). */
  today?: CalendarDate
  /** Longest custom range in days. */
  maxDays?: number
}

/**
 * The time picker of every observability page (Grafana / Datadog): quick ranges 15m–14d as a segmented
 * control on wide screens and a select on narrow ones, an optional custom date range, and auto refresh.
 */
export function TimeRangePicker<R extends string = QuickRange>({
  value,
  onChange,
  ranges = QUICK_RANGES as unknown as readonly R[],
  titles,
  refresh,
  onRefreshChange,
  custom,
  onCustomChange,
  today,
  maxDays = 90,
  ...rest
}: TimeRangePickerProps<R>) {
  const { t } = useKitI18n()
  // Your titles win; the built-in ranges speak the page's language.
  const title = (r: R) => titles?.[r] ?? ((QUICK_RANGES as readonly string[]).includes(r) ? t(`time.quick.${r}` as KitMessageKey) : r)
  const quick = custom ? [] : [value]
  const pickQuick = (r: R) => {
    onCustomChange?.(null)
    onChange(r)
  }
  return (
    <div {...rest} className="flex flex-wrap items-center gap-2">
      <ToggleButtonGroup
        aria-label={t('time.label')}
        size="sm"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={quick}
        onSelectionChange={(k) => {
          const [v] = [...k]
          if (v) pickQuick(v as R)
        }}
        className="hidden lg:inline-flex"
      >
        {ranges.map((r, i) => (
          <ToggleButton key={r} id={r} aria-label={title(r)}>
            {i > 0 && <ToggleButtonGroup.Separator />}
            {r}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <Select aria-label={t('time.label')} className="w-40 lg:hidden" value={custom ? null : value} placeholder={t('time.customRange')} onChange={(k) => k && pickQuick(k as R)}>
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {ranges.map((r) => (
              <ListBox.Item key={r} id={r} textValue={title(r)}>
                {title(r)}
                <ListBox.ItemIndicator />
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>
      {onCustomChange && (
        <DateRangeFilter aria-label={t('time.customRange')} placeholder={t('time.custom')} value={custom ?? null} onChange={onCustomChange} today={today ?? todayIn(getLocalTimeZone())} maxDays={maxDays} />
      )}
      {onRefreshChange && (
        <Dropdown>
          <Button size="sm" variant="secondary" aria-label={t('time.refreshValue', { value: refresh === 'off' || !refresh ? t('time.off') : refresh })}>
            <ArrowsRotateRight />
            {refresh === 'off' ? t('time.off') : refresh}
          </Button>
          <Dropdown.Popover>
            <Dropdown.Menu aria-label={t('time.refresh')} selectionMode="single" selectedKeys={[refresh ?? 'off']} onSelectionChange={(k) => onRefreshChange([...(k as Set<string>)][0] as Refresh)}>
              {REFRESH.map((r) => (
                <Dropdown.Item key={r} id={r} textValue={r}>
                  <Label>{r === 'off' ? t('time.refreshOff') : t('time.every', { interval: r })}</Label>
                </Dropdown.Item>
              ))}
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      )}
    </div>
  )
}
