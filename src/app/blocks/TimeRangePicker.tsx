import { Button, Dropdown, Label, Select, ListBox, ToggleButton, ToggleButtonGroup } from '@heroui/react'
import { ArrowsRotateRight } from '@gravity-ui/icons'
import { RANGE_SPEC, TIME_RANGES, type TimeRange } from '../data/telemetry'

export const REFRESH = ['off', '10s', '30s', '1m', '5m'] as const
export type Refresh = (typeof REFRESH)[number]

/** Quick ranges 15m–14d (segmented on wide screens, select on narrow) + auto-refresh menu. */
export function TimeRangePicker({ value, onChange, refresh, onRefreshChange }: { value: TimeRange; onChange: (r: TimeRange) => void; refresh?: Refresh; onRefreshChange?: (r: Refresh) => void }) {
  return (
    <div className="flex items-center gap-2">
      <ToggleButtonGroup
        aria-label="Time range"
        size="sm"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={[value]}
        onSelectionChange={(k) => {
          const [v] = [...k]
          if (v) onChange(v as TimeRange)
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
      <Select aria-label="Time range" className="w-40 lg:hidden" value={value} onChange={(k) => k && onChange(k as TimeRange)}>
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
