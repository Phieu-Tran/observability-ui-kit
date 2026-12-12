import { useState } from 'react'
import { Card } from '@heroui/react'
import { Persons, ShoppingCart, Wallet } from '@gravity-ui/icons'
import { Signal } from '../../composites/signal/component'
import type { BlockDoc } from '../types'
import { StatsRow } from './component'

// Deterministic demo series: a gentle rise with a weekly wobble.
const wave = (base: number, rise: number, seed: number) => Array.from({ length: 24 }, (_, i) => base * (1 + (rise * i) / 24 + 0.06 * Math.sin(i * 0.9 + seed)))

function Filters() {
  const [sel, setSel] = useState<string | null>('open')
  return (
    <div className="flex w-full flex-col gap-2">
      <StatsRow
        columns={3}
        aria-label="Tickets"
        selectedId={sel}
        onSelect={(id) => setSel((s) => (s === id ? null : id))}
        items={[
          { id: 'open', label: 'Open', value: 42, trend: 12, invertTrend: true, caption: 'vs last week' },
          { id: 'pending', label: 'Waiting on customer', value: 17 },
          { id: 'solved', label: 'Solved', value: 318, trend: 6.4, caption: 'vs last week', href: '#solved' },
        ]}
      />
      <p className="text-sm text-muted" aria-live="polite">{sel ? `Filtered: ${sel}` : 'All tickets'}</p>
    </div>
  )
}

function HostHealth() {
  const [sel, setSel] = useState<string | null>(null)
  const down = 3
  const warn = 7
  return (
    <StatsRow
      columns={4}
      aria-label="Hosts"
      selectedId={sel}
      onSelect={(id) => setSel((s) => (s === id ? null : id))}
      items={[
        { id: 'all', label: 'Hosts', value: 248 },
        { id: 'up', label: 'Up', value: 238, tone: 'success' },
        { id: 'warn', label: 'Warning', value: warn, tone: warn > 0 ? 'warning' : 'default' },
        { id: 'down', label: 'Down', value: down, tone: down > 0 ? 'danger' : 'default', toneLabel: `${down} hosts not answering` },
      ]}
    />
  )
}

export const doc: BlockDoc = {
  slug: 'stats-row',
  name: 'StatsRow',
  group: 'Data',
  description: 'A row of KPI cards: label, value, change against the previous period, an optional icon tile and sparkline, and one highlighted card for the number that matters most.',
  covers: ['Tailwind Plus stats', 'Tabler stat cards', 'AntD Statistic in Card'],
  builtFrom: ['Card', 'Shape', 'Sparkline', 'Trending'],
  props: [
    {
      component: 'StatsRow',
      rows: [
        { name: 'items', type: 'StatItem[]', description: 'The figures, in reading order.' },
        { name: 'columns', type: '2 | 3 | 4 | 5', default: '4', description: 'Cards per row on wide screens; wraps to 2, then 1.' },
        { name: 'leading / trailing', type: 'ReactNode', description: 'Custom cards (a live counter, a gauge) in the same grid.' },
        { name: 'locale', type: 'string', description: 'Number formatting locale.' },
        { name: 'aria-label', type: 'string', default: '"Key figures"', description: 'Name of the section.' },
        { name: 'onSelect / selectedId', type: '(id) => void / string | null', description: 'Every card becomes a button (numbers as filter tabs); the selected one is outlined and pressed.' },
      ],
    },
    {
      component: 'StatItem',
      rows: [
        { name: 'id / label', type: 'string', description: 'Key and visible label.' },
        { name: 'value', type: 'number | string', description: 'Numbers use `format` (Intl), e.g. `{ style: "currency", currency: "USD" }` or `{ notation: "compact" }`.' },
        { name: 'prefix / suffix', type: 'ReactNode', description: 'Units that Intl does not cover: "min", "days".' },
        { name: 'trend / invertTrend', type: 'number / boolean', description: 'Percent change; invert when a rise is bad.' },
        { name: 'caption', type: 'ReactNode', description: 'What the change compares with.' },
        { name: 'icon / slot', type: 'ReactNode / number', description: 'Icon tile and its palette slot (also colors the sparkline).' },
        { name: 'data', type: 'number[]', description: 'Recent values for the sparkline.' },
        { name: 'highlight', type: 'boolean', description: 'Accent card. Use once per row.' },
        { name: 'href / onPress', type: 'string / () => void', description: 'The whole card opens a page or acts as a button (one tab stop, the label is its name).' },
        { name: 'tone / toneLabel', type: '"default" | "success" | "warning" | "danger" | "accent" / string', description: 'What the number means now, decided by you (down > 0 is danger): coloured value and a dot before the label. The words ("Problem", "Warning", "OK") are read with the label.' },
      ],
    },
  ],
  a11y: [
    'The row is a named `section`; each sparkline has a text name, and the trend reads as a signed percent, not only a color.',
    'A pressable card is one link or button (its label), stretched over the card: one tab stop, a focus ring on the card, aria-pressed when it filters.',
    'A tone is never colour alone: a word ("Problem", or your `toneLabel`) is read after the label and shown as the dot\'s tooltip.',
    'Highlight text uses the accent foreground token on the accent gradient, so it keeps contrast in both themes.',
  ],
  demos: [
    { title: 'Status tones', description: 'Down is red while any host is down, Warning amber; press a card to filter.', Demo: HostHealth },
    { title: 'Cards you can press', description: 'Open and Waiting filter the list below (press again to clear); Solved opens its own page.', Demo: Filters },
    {
      title: 'Highlight, icons and sparklines',
      Demo: () => (
        <StatsRow
          columns={3}
          items={[
            { id: 'revenue', label: 'Revenue this month', value: 128430, format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }, trend: 8.1, caption: 'vs $118,800 last month', icon: <Wallet />, data: wave(4000, 0.3, 1), highlight: true },
            { id: 'users', label: 'Active users', value: 48200, format: { notation: 'compact' }, trend: 12.4, icon: <Persons />, slot: 2, data: wave(1600, 0.25, 2) },
            { id: 'orders', label: 'Orders', value: 1284, trend: -2.1, icon: <ShoppingCart />, slot: 1, data: wave(45, -0.08, 3) },
          ]}
        />
      ),
    },
    {
      title: 'Plain figures',
      description: 'Labels, values and change only; a custom card at the end.',
      Demo: () => (
        <StatsRow
          items={[
            { id: 'won', label: 'Revenue won (YTD)', value: 1610000, format: { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2 }, trend: 18.4, caption: 'vs 2025' },
            { id: 'avg', label: 'Average deal', value: 32400, format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }, trend: -3.2, caption: 'vs last quarter' },
            { id: 'cycle', label: 'Sales cycle', value: 38, suffix: 'days', trend: -8, invertTrend: true, caption: 'faster than Q3' },
          ]}
          trailing={
            <Card>
              <Card.Content className="flex flex-col gap-2">
                <span className="text-sm text-muted">Right now</span>
                <span className="flex items-center gap-3">
                  <span className="text-2xl font-semibold tabular-nums">131</span>
                  <Signal value={3} label="Live traffic" size="sm" />
                </span>
                <span className="text-xs text-muted">visitors in the last 5 minutes</span>
              </Card.Content>
            </Card>
          }
        />
      ),
    },
  ],
}
