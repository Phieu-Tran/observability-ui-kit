import { useState } from 'react'
import { SearchField, Switch } from '@heroui/react'
import type { CompositeDoc } from '../../../composites/types'
import { HostNavigator, type HostNavNode } from './component'

const TREE: HostNavNode[] = [
  {
    id: 'sgp',
    label: 'Singapore',
    children: [
      { id: 'sgp-k8s', label: 'Kubernetes nodes', children: [{ id: 'k8s-1', label: 'sgp-k8s-01', status: 'ok' }, { id: 'k8s-2', label: 'sgp-k8s-02', status: 'critical' }, { id: 'k8s-3', label: 'sgp-k8s-03', status: 'ok' }] },
      { id: 'sgp-db', label: 'Databases', children: [{ id: 'pg-1', label: 'sgp-pg-01', status: 'ok', keywords: ['10.10.0.24', 'billing-primary'] }, { id: 'pg-2', label: 'sgp-pg-02', status: 'warning', keywords: ['10.10.0.25', 'billing-replica'] }] },
    ],
  },
  {
    id: 'fra',
    label: 'Frankfurt',
    children: [
      { id: 'fra-vm', label: 'VMs', children: [{ id: 'vm-1', label: 'fra-vm-01', status: 'ok' }, { id: 'vm-2', label: 'fra-vm-02', status: 'maintenance' }] },
      { id: 'fra-nfs', label: 'Storage', children: [{ id: 'nfs-1', label: 'fra-nfs-01', status: 'unknown' }] },
    ],
  },
]

function WithFilter() {
  const [problems, setProblems] = useState(false)
  const [sel, setSel] = useState<string | null>(null)
  return (
    <div className="flex w-72 flex-col gap-3">
      <Switch isSelected={problems} onChange={setProblems}>
        <Switch.Content>
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
          Problems only
        </Switch.Content>
      </Switch>
      <HostNavigator aria-label="Hosts by site" items={TREE} selectedId={sel} onSelect={setSel} problemsOnly={problems} />
    </div>
  )
}

function WithSearch() {
  const [q, setQ] = useState('')
  return (
    <div className="flex w-72 flex-col gap-3">
      <SearchField aria-label="Find a host" value={q} onChange={setQ}>
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input placeholder="Find a host" />
          <SearchField.ClearButton />
        </SearchField.Group>
      </SearchField>
      <HostNavigator aria-label="Hosts by site" items={TREE} query={q} />
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'host-navigator',
  name: 'HostNavigator',
  group: 'Observability',
  description: 'Sites, groups and hosts as a tree with a status dot on every row. A group shows the worst status below it and "problems / hosts", so a collapsed tree still says where to look. Pairs with Honeycomb.',
  covers: ['Zabbix Host navigator', 'Checkmk host tree', 'Lens / Headlamp resource tree'],
  builtFrom: ['Tree'],
  props: [
    {
      component: 'HostNavigator',
      rows: [
        { name: 'items', type: '{ id, label, status?, icon?, children? }[]', description: 'Leaves carry a status; groups roll it up (worst wins).' },
        { name: 'selectedId / onSelect', type: 'string | null / (id | null) => void', description: 'A group to filter by, or a host to open. Selecting again clears it.' },
        { name: 'problemsOnly', type: 'boolean', description: 'Hide groups and hosts without critical, warning or no-data hosts.' },
        { name: 'okTone', type: '"accent" | "neutral" | "success"', default: '"accent"', description: 'Match the Honeycomb next to it.' },
        { name: 'items[].keywords', type: 'string[]', description: 'Other words that find a host with query: IPs, aliases, an FQDN. When one matches instead of the name, it shows next to the name.' },
        { name: 'query', type: 'string', description: 'Find hosts: keep hosts whose name, or a group above them, holds the text; open the groups down to each match and mark it. Use filterHostNav(items, query).hostIds to filter the rest of the page the same way.' },
      ],
    },
  ],
  a11y: ['A WAI-ARIA tree (the kit Tree): arrow keys to move and expand, Enter to select. Each row is named with its status and, for groups, "n of m with problems"; the dot is decorative.', 'With query, a search that finds nothing says so in a status line instead of an empty tree.'],
  demos: [
    { title: 'Sites with roll-up', Demo: () => <HostNavigator aria-label="Hosts by site" items={TREE} className="w-72" /> },
    { title: 'Problems only', Demo: WithFilter },
    { title: 'Find a host', description: 'Type "pg", "frankfurt", an IP (10.10.0.25) or an alias (billing-replica): groups open down to each match.', Demo: WithSearch },
  ],
}
