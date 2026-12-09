import type { CompositeDoc } from '../composites/types'

// Every composite ships a doc.tsx next to its component; the showcase discovers them here.
// Domain packs (src/domains/<domain>/<slug>) are layer-2 components too and share the same pages.
const docs = import.meta.glob<{ doc: CompositeDoc }>(['../composites/*/doc.tsx', '../domains/*/*/doc.tsx'], { eager: true })
const sources = import.meta.glob<string>(['../composites/*/component.tsx', '../domains/*/*/component.tsx'], { query: '?raw', import: 'default' })
const docSources = import.meta.glob<string>(['../composites/*/doc.tsx', '../domains/*/*/doc.tsx'], { query: '?raw', import: 'default' })

export const COMPOSITE_GROUPS = ['Layout', 'Data display', 'Charts', 'Inputs & feedback', 'Observability'] as const

/** Folder of each doc, keyed by slug: "../composites/tree" or "../domains/observability/log-viewer". */
const dirs = new Map(Object.entries(docs).map(([path, m]) => [m.doc.slug, path.replace(/\/doc\.tsx$/, '')]))

export const composites: CompositeDoc[] = Object.values(docs)
  .map((m) => m.doc)
  .sort((a, b) => COMPOSITE_GROUPS.indexOf(a.group) - COMPOSITE_GROUPS.indexOf(b.group) || a.name.localeCompare(b.name))

export const findComposite = (slug?: string) => composites.find((c) => c.slug === slug)
/** Import path shown on a composite's page, e.g. "@/domains/observability/log-viewer/component". */
export const importPath = (slug: string) => `${(dirs.get(slug) ?? `../composites/${slug}`).replace(/^\.\./, '@')}/component`
export const loadComponentSource = (slug: string) => sources[`${dirs.get(slug)}/component.tsx`]()
export const loadDocSource = (slug: string) => docSources[`${dirs.get(slug)}/doc.tsx`]()
