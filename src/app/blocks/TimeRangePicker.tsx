import { Button, Dropdown, Label, Select, ListBox, ToggleButton, ToggleButtonGroup } from '@heroui/react'
import { CalendarDate } from '@internationalized/date'
import { DateRangeFilter, type DateRange } from '../../composites/date-range-filter/component'
import { ArrowsRotateRight } from '@gravity-ui/icons'
import { RANGE_SPEC, TIME_RANGES, type TimeRange } from '../data/telemetry'

export const REFRESH = ['off', '10s', '30s', '1m', '5m'] as const
export type Refresh = (typeof REFRESH)[number]

export const APP_TODAY = new CalendarDate(2026, 12, 9)

/**
 * Quick ranges 15m–14d (segmented on wide screens, select on narrow), an optional custom
 * date range, and an auto-refresh menu. Choosing a quick range clears the custom one.
 */
export function TimeRangePicker({
  value,
  onChange,
  refresh,
  onRefreshChange,
  custom,
  onCustomChange,
}: {
  value: TimeRange
  onChange: (r: TimeRange) => void
  refresh?: Refresh
  onRefreshChange?: (r: Refresh) => void
  custom?: DateRange | null
  onCustomChange?: (r: DateRange | null) => void
}) {
  const quick = custom ? [] : [value]
  const pickQuick = (r: TimeRange) => {
    onCustomChange?.(null)
    onChange(r)
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <ToggleButtonGroup
        aria-label="Time range"
        size="sm"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={quick}
        onSelectionChange={(k) => {
          const [v] = [...k]
          if (v) pickQuick(v as TimeRange)
        }}
        className="hidden lg:inline-flex"
      >
        {TIME_RANGES.map((r, i) => (
          <ToggleButton key={r} id={r} aria-label={RANGE_SPEC[r].title}>
            {i > 0 && <ToggleButtonGroup.Separator />}
            {r}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <Select aria-label="Time range" className="w-40 lg:hidden" value={custom ? null : value} placeholder="Custom range" onChange={(k) => k && pickQuick(k as TimeRange)}>
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {TIME_RANGES.map((r) => (
              <ListBox.Item key={r} id={r} textValue={RANGE_SPEC[r].title}>
                {RANGE_SPEC[r].title}
                <ListBox.ItemIndicator />
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>
      {onCustomChange && <DateRangeFilter aria-label="Custom range" placeholder="Custom" value={custom ?? null} onChange={onCustomChange} today={APP_TODAY} maxDays={90} />}
      {onRefreshChange && (
        <Dropdown>
          <Button size="sm" variant="secondary" aria-label={`Auto refresh: ${refresh}`}>
            <ArrowsRotateRight />
            {refresh === 'off' ? 'Off' : refresh}
          </Button>
          <Dropdown.Popover>
            <Dropdown.Menu aria-label="Auto refresh" selectionMode="single" selectedKeys={[refresh ?? 'off']} onSelectionChange={(k) => onRefreshChange([...(k as Set<string>)][0] as Refresh)}>
              {REFRESH.map((r) => (
                <Dropdown.Item key={r} id={r} textValue={r}>
                  <Label>{r === 'off' ? 'Auto refresh off' : `Every ${r}`}</Label>
                </Dropdown.Item>
              ))}
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      )}
    </div>
  )
}
