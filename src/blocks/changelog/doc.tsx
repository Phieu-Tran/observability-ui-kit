import type { BlockDoc } from '../types'
import { Changelog, type Release } from './component'

const RELEASES: Release[] = [
  { version: '2.15.0', date: 'Dec 11, 2026', kind: 'upcoming', summary: 'Status page subscriptions and richer traces.', notes: ['Status page subscriptions by email', 'Trace waterfall shows span errors inline'] },
  { version: '2.14.0', date: 'Dec 9, 2026', kind: 'latest', summary: 'Time ranges, live logs and smarter pickers.', notes: ['Time range picker 15m – 14d with auto refresh', 'Logs live tail', 'Charts rebuilt on Recharts'] },
  { version: '2.13.2', date: 'Nov 28, 2026', kind: 'fix', notes: ['Fixed CSV export of the users table', 'Dark mode contrast on charts'] },
  { version: '2.0.0', date: 'Jun 2, 2026', kind: 'breaking', summary: 'The new data model.', notes: ['Old dashboard links redirect for 90 days', 'API v1 is read-only'] },
]

export const doc: BlockDoc = {
  slug: 'changelog',
  name: 'Changelog',
  group: 'Content',
  description: 'Releases newest first, each a card with its version as a heading, a kind chip (upcoming, latest, feature, fix, breaking), the date, a summary and notes. Every release has an anchor; an optional rail follows the reader.',
  covers: ['Tailwind Plus changelog', 'Tabler changelog', 'Keep a Changelog page'],
  builtFrom: ['Card', 'Chip', 'ScrollSpy'],
  props: [
    {
      component: 'Changelog',
      rows: [
        { name: 'releases', type: '{ version; date; kind?; summary?; notes }[]', description: 'Newest first.' },
        { name: 'rail', type: 'boolean', description: '"On this page" rail with every version on wide screens.' },
        { name: 'idPrefix', type: 'string', default: '"v"', description: 'Anchor prefix: #v2-14-0. Change it when two changelogs share a page.' },
        { name: 'extra', type: '{ id; label; content }[]', description: 'Sections after the releases (an FAQ), also in the rail.' },
      ],
    },
  ],
  a11y: ['Each release is a section named by its version heading; links like #v2-14-0 land on it and move focus there via the rail.'],
  demos: [
    { title: 'Release notes', Demo: () => <Changelog idPrefix="demo-v" releases={RELEASES} /> },
    { title: 'With an "On this page" rail', description: 'The rail appears from 1280px.', Demo: () => <Changelog rail idPrefix="rail-v" releases={RELEASES.slice(0, 3)} /> },
  ],
}
