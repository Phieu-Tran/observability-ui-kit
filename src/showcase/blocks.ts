import { BLOCK_GROUPS, type BlockDoc } from '../blocks/types'

// Every block ships a doc.tsx next to its component; the showcase discovers them here.
const docs = import.meta.glob<{ doc: BlockDoc }>('../blocks/*/doc.tsx', { eager: true })
const sources = import.meta.glob<string>('../blocks/*/component.tsx', { query: '?raw', import: 'default' })
const docSources = import.meta.glob<string>('../blocks/*/doc.tsx', { query: '?raw', import: 'default' })

export { BLOCK_GROUPS }

export const builtBlocks: BlockDoc[] = Object.values(docs)
  .map((m) => m.doc)
  .sort((a, b) => BLOCK_GROUPS.indexOf(a.group) - BLOCK_GROUPS.indexOf(b.group) || a.name.localeCompare(b.name))

export const findBlock = (slug?: string) => builtBlocks.find((b) => b.slug === slug)
export const blockImportPath = (slug: string) => `@/blocks/${slug}/component`
export const loadBlockSource = (slug: string) => sources[`../blocks/${slug}/component.tsx`]()
export const loadBlockDocSource = (slug: string) => docSources[`../blocks/${slug}/doc.tsx`]()
