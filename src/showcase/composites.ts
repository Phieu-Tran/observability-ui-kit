import type { CompositeDoc } from '../composites/types'

// Every composite ships a doc.tsx next to its component; the showcase discovers them here.
const docs = import.meta.glob<{ doc: CompositeDoc }>('../composites/*/doc.tsx', { eager: true })
const sources = import.meta.glob<string>('../composites/*/component.tsx', { query: '?raw', import: 'default' })
const docSources = import.meta.glob<string>('../composites/*/doc.tsx', { query: '?raw', import: 'default' })

export const COMPOSITE_GROUPS = ['Layout', 'Data display', 'Charts', 'Inputs & feedback'] as const

export const composites: CompositeDoc[] = Object.values(docs)
  .map((m) => m.doc)
  .sort((a, b) => COMPOSITE_GROUPS.indexOf(a.group) - COMPOSITE_GROUPS.indexOf(b.group) || a.name.localeCompare(b.name))

export const findComposite = (slug?: string) => composites.find((c) => c.slug === slug)
export const loadComponentSource = (slug: string) => sources[`../composites/${slug}/component.tsx`]()
export const loadDocSource = (slug: string) => docSources[`../composites/${slug}/doc.tsx`]()
