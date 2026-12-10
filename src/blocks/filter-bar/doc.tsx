import { useState } from 'react'
import { Button, ToggleButton, ToggleButtonGroup } from '@heroui/react'
import { ArrowDownToLine, LayoutCellsLarge, ListUl } from '@gravity-ui/icons'
import { PEOPLE } from '../_demo/people'
import type { BlockDoc } from '../types'
import { FilterBar } from './component'

function Full() {
  const [status, setStatus] = useState('all')
  const [query, setQuery] = useState('')
  const [team, setTeam] = useState('')
  const [role, setRole] = useState('')
  const count = (s: string) => PEOPLE.filter((p) => s === 'all' || p.status === s).length
  const hits = PEOPLE.filter((p) => (status === 'all' || p.status === status) && (!team || p.team === team) && (!role || p.role === role) && p.name.toLowerCase().includes(query.toLowerCase())).length
  return (
    <div className="flex flex-col gap-3">
      <FilterBar
        segments={{ 'aria-label': 'Status', value: status, onChange: setStatus, options: ['all', 'active', 'invited', 'suspended'].map((s) => ({ id: s, label: s[0].toUpperCase() + s.slice(1), count: count(s) })) }}
        search={{ 'aria-label': 'Search people', value: query, onChange: setQuery, placeholder: 'Name' }}
        filters={[
          { id: 'team', label: 'Team', value: team, onChange: setTeam, options: ['Platform', 'Payments', 'Growth', 'Support'].map((t) => ({ id: t, label: t })) },
          { id: 'role', label: 'Role', value: role, onChange: setRole, options: ['Admin', 'Editor', 'Viewer'].map((r) => ({ id: r, label: r })) },
        ]}
        isFiltered={Boolean(query || team || role || status !== 'all')}
        onClear={() => {
          setQuery('')
          setTeam('')
          setRole('')
          setStatus('all')
        }}
        end={
          <Button size="sm" variant="secondary">
            <ArrowDownToLine />
            Export
          </Button>
        }
      />
      <p className="text-sm text-muted" aria-live="polite">
        {hits} of {PEOPLE.length} people match
      </p>
    </div>
  )
}

function SearchAndView() {
  const [q, setQ] = useState('')
  const [view, setView] = useState('grid')
  return (
    <FilterBar
      search={{ 'aria-label': 'Search files', value: q, onChange: setQ, placeholder: 'Search files' }}
      end={
        <ToggleButtonGroup aria-label="View" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[view]} onSelectionChange={(k) => setView(String([...k][0]))}>
          <ToggleButton id="grid" aria-label="Grid">
            <LayoutCellsLarge />
          </ToggleButton>
          <ToggleButton id="list" aria-label="List">
            <ToggleButtonGroup.Separator />
            <ListUl />
          </ToggleButton>
        </ToggleButtonGroup>
      }
    />
  )
}

export const doc: BlockDoc = {
  slug: 'filter-bar',
  name: 'FilterBar',
  group: 'Data',
  description: 'The row of controls above a list or table: a status switch with counts, search, dropdown filters with an "any" choice, one "Clear filters", and a slot at the end for exports or a view switch.',
  covers: ['Tailwind Plus filters', 'Tabler table toolbar', 'AntD Table filter bar'],
  builtFrom: ['SearchField', 'Select', 'ToggleButtonGroup', 'Button'],
  props: [
    {
      component: 'FilterBar',
      rows: [
        { name: 'segments', type: '{ aria-label; options: { id; label; count? }[]; value; onChange }', description: 'One status at a time, with counts.' },
        { name: 'search', type: '{ aria-label; value; onChange; placeholder? }', description: 'Free-text search.' },
        { name: 'filters', type: 'FilterSelect[]', description: '`{ id, label, options, value, onChange, anyLabel?, width? }`; `""` means any.' },
        { name: 'isFiltered / onClear', type: 'boolean / () => void', description: 'Shows "Clear filters" while anything is narrowed.' },
        { name: 'end', type: 'ReactNode', description: 'Right side: export, view switch, bulk actions.' },
      ],
    },
  ],
  a11y: [
    'Every control has a name: the segments group, the search field, each select ("Role").',
    'Pair it with a polite live region or a result count so screen readers hear the effect of a filter.',
  ],
  demos: [
    { title: 'Status, search, two filters, export', Demo: Full },
    { title: 'Search and a view switch', Demo: SearchAndView },
  ],
}
