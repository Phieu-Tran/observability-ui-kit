import type { ComponentType } from 'react'

export interface PropRow {
  name: string
  type: string
  default?: string
  description: string
}

export interface CompositeDemo {
  title: string
  description?: string
  Demo: ComponentType
}

/** Showcase metadata each composite exports from its `doc.tsx`. */
export interface CompositeDoc {
  slug: string
  name: string
  group: 'Layout' | 'Data display' | 'Charts' | 'Inputs & feedback' | 'Observability'
  description: string
  /** Which Ant Design / Tabler items this covers. */
  covers: string[]
  /** HeroUI primitives it is composed from. */
  builtFrom: string[]
  props: { component: string; rows: PropRow[] }[]
  a11y: string[]
  demos: CompositeDemo[]
}
