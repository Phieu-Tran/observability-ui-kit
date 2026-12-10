import { useState } from 'react'
import type { BlockDoc } from '../types'
import { SearchResults, type SearchResult } from './component'

const RESULTS: SearchResult[] = [
  { id: '1', type: 'service', title: 'checkout', href: '#checkout', snippet: 'Payments · 99.94% uptime · p95 209 ms', meta: 'Service owned by Payments' },
  { id: '2', type: 'incident', title: 'INC-212 Checkout latency', href: '#inc-212', snippet: 'p95 above 1 s on checkout for 38 minutes after the cache change.', meta: 'Resolved · Dec 9' },
  { id: '3', type: 'page', title: 'Checkout flow', href: '#flow', snippet: 'Plan and seats, billing details, payment and confirmation.', meta: '/checkout' },
  { id: '4', type: 'person', title: 'Duc Nguyen', href: '#duc', snippet: 'Payments engineer, owns the checkout cache.', meta: 'duc@acme.io' },
]
const TYPES = [
  { id: 'service', label: 'Services' },
  { id: 'incident', label: 'Incidents' },
  { id: 'page', label: 'Pages' },
  { id: 'person', label: 'People' },
]

function Page() {
  const [type, setType] = useState('all')
  return <SearchResults query="checkout" results={RESULTS} types={TYPES} activeType={type} onTypeChange={setType} />
}

export const doc: BlockDoc = {
  slug: 'search-results',
  name: 'SearchResults',
  group: 'Content',
  description: 'A full search results page: how many results for the query, filters by kind with counts, each result with its kind, a linked title and snippet with the matching words marked, and loading and empty states.',
  covers: ['Tailwind Plus search results', 'Tabler search results', 'Algolia-style results'],
  builtFrom: ['ToggleButtonGroup', 'Chip', 'Link', 'Skeleton'],
  props: [
    {
      component: 'SearchResults',
      rows: [
        { name: 'query / results', type: 'string / { id; type; title; href; snippet?; meta? }[]', description: 'Results already ranked; the words of the query are marked in titles and snippets.' },
        { name: 'types / activeType / onTypeChange', type: '{ id; label }[] / string / (t) => void', description: 'Filters by kind with counts; "All" comes first.' },
        { name: 'isLoading / emptyText', type: 'boolean / ReactNode', description: 'Skeleton rows while searching; advice when nothing matches.' },
      ],
    },
  ],
  a11y: ['The result count is a polite live region; matches use `<mark>`, which screen readers can announce.', 'Results are an ordered list of links, in ranking order.'],
  demos: [
    { title: 'Results with type filters', Demo: Page },
    {
      title: 'Loading and no results',
      Demo: () => (
        <div className="grid w-full gap-6 md:grid-cols-2">
          <SearchResults query="latency" results={[]} isLoading />
          <SearchResults query="kubernetes billing" results={[]} emptyText="Try “billing” or “k8s”." />
        </div>
      ),
    },
  ],
}
