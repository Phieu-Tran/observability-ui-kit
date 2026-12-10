'use client'

import { useMemo, useState } from 'react'
import { CalendarDate, endOfMonth, startOfMonth, startOfWeek, type DateValue } from '@internationalized/date'
import { Button, I18nProvider, ListBox, Popover, RangeCalendar, Separator } from '@heroui/react'
import { Calendar as CalendarIcon, Xmark } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'
import { useKitI18n, weekStartOf, type KitMessageKey } from '../_i18n/i18n'

export interface DateRange {
  start: CalendarDate
  end: CalendarDate
}

export interface RangePreset {
  id: string
  label: string
  /** `locale` decides where a week starts ("This week"). */
  range: (today: CalendarDate, locale: string) => DateRange
}

/** Common presets; `today` is injected so demos and tests can pin the date. */
export const DEFAULT_PRESETS: RangePreset[] = [
  { id: 'today', label: 'Today', range: (t) => ({ start: t, end: t }) },
  { id: 'yesterday', label: 'Yesterday', range: (t) => ({ start: t.subtract({ days: 1 }), end: t.subtract({ days: 1 }) }) },
  { id: '7d', label: 'Last 7 days', range: (t) => ({ start: t.subtract({ days: 6 }), end: t }) },
  { id: '14d', label: 'Last 14 days', range: (t) => ({ start: t.subtract({ days: 13 }), end: t }) },
  { id: '30d', label: 'Last 30 days', range: (t) => ({ start: t.subtract({ days: 29 }), end: t }) },
  { id: 'week', label: 'This week', range: (t, locale) => ({ start: startOfWeek(t, locale), end: t }) },
  { id: 'month', label: 'This month', range: (t) => ({ start: startOfMonth(t), end: t }) },
  { id: 'last-month', label: 'Last month', range: (t) => ({ start: startOfMonth(t.subtract({ months: 1 })), end: endOfMonth(t.subtract({ months: 1 })) }) },
]

const toDate = (d: DateValue) => new CalendarDate(d.year, d.month, d.day)
const same = (a: DateRange | null, b: DateRange | null) => Boolean(a && b && a.start.compare(b.start) === 0 && a.end.compare(b.end) === 0)

export interface DateRangeFilterProps extends DomProps {
  value: DateRange | null
  onChange: (range: DateRange | null) => void
  /** "Today" for presets; defaults to the real date. */
  today: CalendarDate
  presets?: RangePreset[]
  /** BCP 47 locale for month and day names, e.g. "vi-VN"; defaults to the page's (KitI18nProvider, else the browser's). */
  locale?: string
  /** Show two months side by side (wide screens). */
  months?: 1 | 2
  placeholder?: string
  /** Longest allowed range in days. */
  maxDays?: number
  minValue?: CalendarDate
  maxValue?: CalendarDate
  'aria-label'?: string
  size?: 'sm' | 'md'
}

/**
 * Date range filter: a button that opens presets + a range calendar, with Today, Clear and Apply.
 * Covers AntD RangePicker with presets and the "from / to" pickers of reporting screens.
 */
export function DateRangeFilter({
  value,
  onChange,
  today,
  presets = DEFAULT_PRESETS,
  locale: localeProp,
  months = 2,
  placeholder,
  maxDays,
  minValue,
  maxValue,
  'aria-label': ariaLabelProp,
  size = 'sm',
  ...rest
}: DateRangeFilterProps) {
  const { t, locale: pageLocale, weekStart: pageWeekStart } = useKitI18n()
  const locale = localeProp ?? pageLocale
  // A locale given here also decides the first day of the week.
  const weekStart = localeProp ? weekStartOf(localeProp) : pageWeekStart
  const ariaLabel = ariaLabelProp ?? t('range.label')
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<DateRange | null>(value)
  const fmt = useMemo(() => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }), [locale])
  const show = (r: DateRange) => (r.start.compare(r.end) === 0 ? fmt.format(r.start.toDate('UTC')) : `${fmt.format(r.start.toDate('UTC'))} – ${fmt.format(r.end.toDate('UTC'))}`)
  // The built-in presets speak the page's language; your own keep the label you gave them.
  const presetLabel = (p: RangePreset) => (DEFAULT_PRESETS.includes(p) ? t(`range.preset.${p.id}` as KitMessageKey) : p.label)
  const activePreset = presets.find((p) => same(p.range(today, locale), draft))
  const days = draft ? draft.end.compare(draft.start) + 1 : 0
  const tooLong = maxDays !== undefined && days > maxDays

  const cal = (offset: number, first: boolean, last: boolean) => (
    <div className="w-64">
      <RangeCalendar.Header>
        {first ? <RangeCalendar.NavButton slot="previous" /> : <span className="size-6" />}
        <RangeCalendar.Heading className="flex-none" offset={{ months: offset }} />
        {last ? <RangeCalendar.NavButton slot="next" /> : <span className="size-6" />}
      </RangeCalendar.Header>
      <RangeCalendar.Grid offset={{ months: offset }}>
        <RangeCalendar.GridHeader>{(day) => <RangeCalendar.HeaderCell>{day}</RangeCalendar.HeaderCell>}</RangeCalendar.GridHeader>
        <RangeCalendar.GridBody>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.GridBody>
      </RangeCalendar.Grid>
    </div>
  )

  return (
    <I18nProvider {...rest} locale={locale}>
      <Popover
        isOpen={open}
        onOpenChange={(o) => {
          setOpen(o)
          if (o) setDraft(value)
        }}
      >
        <Button size={size} variant="secondary" aria-label={`${ariaLabel}: ${value ? show(value) : t('range.notSet')}`} className="justify-start tabular-nums">
          <CalendarIcon />
          <span className={value ? '' : 'text-muted'}>{value ? show(value) : (placeholder ?? t('range.placeholder'))}</span>
        </Button>
        <Popover.Content placement="bottom end" className="w-max max-w-[calc(100vw-2rem)]">
          <Popover.Dialog aria-label={ariaLabel} className="w-max max-w-[calc(100vw-2rem)] p-0">
            <div className="flex flex-col sm:flex-row">
              <div className="border-b border-separator p-2 sm:w-40 sm:border-e sm:border-b-0">
                <ListBox
                  aria-label={t('range.presets')}
                  selectionMode="single"
                  selectedKeys={activePreset ? [activePreset.id] : []}
                  onSelectionChange={(k) => {
                    const p = presets.find((x) => x.id === [...(k as Set<string>)][0])
                    if (p) setDraft(p.range(today, locale))
                  }}
                  className="flex flex-row flex-wrap gap-1 sm:flex-col"
                >
                  {presets.map((p) => (
                    <ListBox.Item key={p.id} id={p.id} textValue={presetLabel(p)} className="text-sm data-[selected=true]:bg-accent-soft data-[selected=true]:font-medium data-[selected=true]:text-accent-soft-foreground">
                      {presetLabel(p)}
                    </ListBox.Item>
                  ))}
                </ListBox>
              </div>
              <div className="flex flex-col gap-3 p-3">
                <div className="grid grid-cols-2 gap-2" aria-live="polite">
                  {(['start', 'end'] as const).map((k) => (
                    <div key={k} className="rounded-xl border border-separator px-3 py-1.5">
                      <div className="text-[11px] tracking-wide text-muted uppercase">{k === 'start' ? t('range.from') : t('range.to')}</div>
                      <div className="text-sm font-medium tabular-nums">{draft ? fmt.format(draft[k].toDate('UTC')) : '—'}</div>
                    </div>
                  ))}
                </div>
                <RangeCalendar
                  aria-label={ariaLabel}
                  value={draft}
                  onChange={(r) => r && setDraft({ start: toDate(r.start), end: toDate(r.end) })}
                  visibleDuration={{ months }}
                  firstDayOfWeek={weekStart}
                  minValue={minValue}
                  maxValue={maxValue ?? today}
                  className="@container-normal w-full max-w-none"
                >
                  <div className="mx-auto flex w-max gap-8">
                    {cal(0, true, months === 1)}
                    {months === 2 && <div className="hidden md:block">{cal(1, false, true)}</div>}
                  </div>
                </RangeCalendar>
                {tooLong && <p className="text-xs text-danger">{t('range.tooLong', { max: maxDays!, days })}</p>}
                <Separator />
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="ghost" onPress={() => setDraft({ start: today, end: today })}>
                    {t('range.today')}
                  </Button>
                  <Button size="sm" variant="ghost" onPress={() => setDraft(null)}>
                    <Xmark />
                    {t('range.clear')}
                  </Button>
                  <span className="ms-auto text-xs text-muted tabular-nums">{draft ? (days === 1 ? t('range.oneDay') : t('range.days', { count: days })) : ''}</span>
                  <Button
                    size="sm"
                    isDisabled={tooLong}
                    onPress={() => {
                      onChange(draft)
                      setOpen(false)
                    }}
                  >
                    {t('range.apply')}
                  </Button>
                </div>
              </div>
            </div>
          </Popover.Dialog>
        </Popover.Content>
      </Popover>
    </I18nProvider>
  )
}
