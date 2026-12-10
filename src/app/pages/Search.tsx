import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SearchField } from '@heroui/react'
import { PageHeader } from '../../blocks/page-header/component'
import { SearchResults, type SearchResult } from '../../blocks/search-results/component'
import { incidents } from '../data/incidents'
import { users } from '../data/people'
import { services } from '../data/telemetry'
import { AppLayout } from '../layout/AppLayout'
import { navIndex } from '../layout/nav'

const TYPES = [
  { id: 'page', label: 'Pages' },
  { id: 'person', label: 'People' },
  { id: 'service', label: 'Services' },
  { id: 'incident', label: 'Incidents' },
]

const INDEX: SearchResult[] = [
  ...navIndex.filter((n) => n.href).map((n) => ({ id: `p:${n.id}`, type: 'page', title: n.label, href: n.href!, snippet: `${n.section} page`, meta: n.href })),
  ...users.map((u) => ({ id: `u:${u.id}`, type: 'person', title: u.name, href: `/users/${u.id}`, snippet: `${u.title} · ${u.team}`, meta: u.email })),
  ...services.map((s) => ({ id: `s:${s.id}`, type: 'service', title: s.name, href: `/observability/logs?service=${s.id}`, snippet: `${s.status} · p95 ${Math.round(s.p95)} ms · ${s.errorRate.toFixed(2)}% errors`, meta: 'Service' })),
  ...incidents.map((i) => ({ id: `i:${i.id}`, type: 'incident', title: `${i.id} ${i.title}`, href: `/observability/incidents/${i.id}`, snippet: i.summary, meta: `${i.severity} · ${i.status}` })),
]

/** Search across pages, people, services and incidents; reached from "See all results" in the header search. */
export function Search() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const [type, setType] = useState('all')
  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    if (!words.length) return []
    return INDEX.filter((r) => words.every((w) => `${r.title} ${r.snippet ?? ''}`.toLowerCase().includes(w)))
  }, [q])
  return (
    <AppLayout crumbs={[{ label: 'Search' }]}>
      <PageHeader title="Search" description="Pages, people, services and incidents.">
        <SearchField
          aria-label="Search Acme Console"
          value={q}
          onChange={(v) => {
            setParams(v ? { q: v } : {}, { replace: true })
            setType('all')
          }}
          className="max-w-xl"
        >
          <SearchField.Group>
            <SearchField.SearchIcon />
            <SearchField.Input placeholder="checkout, Mai, INC-212…" />
            <SearchField.ClearButton />
          </SearchField.Group>
        </SearchField>
      </PageHeader>
      {q ? (
        <SearchResults query={q} results={results} types={TYPES} activeType={type} onTypeChange={setType} emptyText="Try a service name, a person or an incident number." />
      ) : (
        <p className="text-sm text-muted">Type to search, or press Ctrl+K anywhere.</p>
      )}
    </AppLayout>
  )
}
