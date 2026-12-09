import { CalendarDate } from '@internationalized/date'
import type { DateRange } from '../../composites/date-range-filter/component'
import { TimeRangePicker as DomainTimeRangePicker, type Refresh } from '../../domains/observability/time-range-picker/component'
import { RANGE_SPEC, TIME_RANGES, type TimeRange } from '../data/telemetry'

export { REFRESH, type Refresh } from '../../domains/observability/time-range-picker/component'

/** The demo app's fixed "today", so every screenshot and test sees the same calendar. */
export const APP_TODAY = new CalendarDate(2026, 12, 9)

const TITLES = Object.fromEntries(TIME_RANGES.map((r) => [r, RANGE_SPEC[r].title])) as Record<TimeRange, string>

/** The observability TimeRangePicker wired to the app's ranges and fixed date. */
export function TimeRangePicker(props: {
  value: TimeRange
  onChange: (r: TimeRange) => void
  refresh?: Refresh
  onRefreshChange?: (r: Refresh) => void
  custom?: DateRange | null
  onCustomChange?: (r: DateRange | null) => void
}) {
  return <DomainTimeRangePicker<TimeRange> {...props} ranges={TIME_RANGES} titles={TITLES} today={APP_TODAY} />
}
