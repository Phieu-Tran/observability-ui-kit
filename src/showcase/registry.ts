import { createElement, type ComponentType } from 'react'
import data from '../primitives/generated/registry.json'

export interface ApiTable {
  name: string
  intro: string
  head: string[]
  rows: string[][]
}

export interface ExampleMeta {
  id: string
  group: 'Usage' | 'Examples' | 'Customization'
  title: string
  file: string
  exportName: string
  isDefault: boolean
}

export interface PrimitiveMeta {
  slug: string
  title: string
  description: string
  category: string
  docsUrl?: string
  sourceUrl?: string
  stylesPath?: string
  ariaUrl?: string
  anatomy: string | null
  accessibility: string | null
  api: ApiTable[]
  examples: ExampleMeta[]
}

export const HEROUI_VERSION: string = data.heroui
export const primitives = data.components as PrimitiveMeta[]

/** Category order follows HeroUI's own component index. */
export const CATEGORY_ORDER = [
  'Buttons',
  'Forms',
  'Date & Time',
  'Navigation',
  'Overlays',
  'Collections',
  'Controls',
  'Feedback',
  'Layout',
  'Media',
  'Pickers',
  'Typography',
  'Data Display',
  'Utilities',
  'Colors',
]

export const primitivesByCategory = CATEGORY_ORDER.map((category) => ({
  category,
  items: primitives.filter((p) => p.category === category).sort((a, b) => a.title.localeCompare(b.title)),
}))

export const exampleTotal = primitives.reduce((n, p) => n + p.examples.length, 0)

export function findPrimitive(slug: string | undefined) {
  return primitives.find((p) => p.slug === slug)
}

// Every example is its own module so a page only loads what it shows.
const modules = import.meta.glob<Record<string, ComponentType>>('../primitives/generated/**/*.tsx')
const sources = import.meta.glob<string>('../primitives/generated/**/*.tsx', { query: '?raw', import: 'default' })

/**
 * A few doc examples read their settings from props that the HeroUI docs
 * playground passes in. These are the same defaults the docs page uses.
 */
const DEMO_PROPS: Record<string, Record<string, unknown>> = {
  'color-slider/01-usage.tsx': { channel: 'hue' },
}

export function loadExample(ex: ExampleMeta) {
  const key = `../primitives/generated/${ex.file}`
  const props = DEMO_PROPS[ex.file]
  return modules[key]().then((m) => {
    const C = (ex.isDefault ? m.default : m[ex.exportName]) as ComponentType<Record<string, unknown>>
    const Wrapped: ComponentType = () => createElement(C, props)
    return { default: props ? Wrapped : (C as ComponentType) }
  })
}

export function loadSource(ex: ExampleMeta) {
  return sources[`../primitives/generated/${ex.file}`]()
}
