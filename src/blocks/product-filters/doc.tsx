import { useMemo, useState } from 'react'
import { PRODUCTS } from '../_demo/products'
import { ProductGrid } from '../product-card/component'
import { toProduct } from '../product-card/doc'
import type { BlockDoc } from '../types'
import { ActiveFilters, emptyProductFilter, filterProducts, ProductFilters, type ProductSort } from './component'

const ALL = PRODUCTS.map(toProduct)
const RANGE: [number, number] = [0, 500]
const CATEGORIES = [...new Set(ALL.map((p) => p.category!))].map((c) => ({ id: c, label: c, count: ALL.filter((p) => p.category === c).length }))
const COLORS = [...new Map(PRODUCTS.flatMap((p) => p.colors).map((c) => [c.id, c])).values()]

function Catalogue() {
  const [f, setF] = useState(emptyProductFilter(RANGE))
  const [sort, setSort] = useState<ProductSort>('featured')
  const shown = useMemo(() => filterProducts(ALL, f, sort), [f, sort])
  return (
    <div className="grid w-full gap-6 lg:grid-cols-[15rem_1fr]">
      <ProductFilters value={f} onChange={setF} categories={CATEGORIES} colors={COLORS} priceRange={RANGE} />
      <div className="flex flex-col gap-4">
        <ActiveFilters value={f} onChange={setF} priceRange={RANGE} categories={CATEGORIES} colors={COLORS} count={shown.length} sort={sort} onSortChange={setSort} />
        <ProductGrid products={shown} columns={3} />
      </div>
    </div>
  )
}

export const doc: BlockDoc = {
  slug: 'product-filters',
  name: 'ProductFilters / ActiveFilters',
  group: 'Commerce',
  description: 'Facets for a catalogue in collapsible sections (categories with counts, a price range, colour swatches, a minimum rating, in stock only) and the bar over the results (how many, the filters in use as removable chips, Clear all, sort). `filterProducts()` applies a filter and a sort on the client.',
  covers: ['Tailwind Plus category filters', 'Shopify collection filters', 'Algolia InstantSearch refinements'],
  builtFrom: ['DisclosureGroup', 'CheckboxGroup', 'Slider', 'RadioGroup', 'Switch', 'TagGroup', 'Select'],
  props: [
    {
      component: 'ProductFilters',
      rows: [
        { name: 'value / onChange', type: '{ categories, price: [min, max], colors, minRating, inStockOnly }', description: 'emptyProductFilter(range) gives a clear one.' },
        { name: 'categories / colors / priceRange', type: '{ id, label, count? }[] / { id, label, swatch }[] / [number, number]', description: 'The facets to offer.' },
        { name: 'currency / defaultExpanded', type: 'string / string[]', description: 'Price format; open sections.' },
      ],
    },
    {
      component: 'ActiveFilters',
      rows: [
        { name: 'value / onChange / priceRange / categories / colors', type: 'as above', description: 'Chips for every filter in use.' },
        { name: 'count / sort / onSortChange', type: 'number / ProductSort / (s) => void', description: 'Result count (announced) and the sort select.' },
        { name: 'filterProducts(products, value, sort)', type: 'Product[]', description: 'Client-side filter and sort.' },
      ],
    },
  ],
  a11y: ['Every facet is a labelled HeroUI control; colour swatches are toggle buttons named by the colour.', 'Chips remove with Delete or Backspace; the result count is a polite live region.'],
  demos: [
    { title: 'Catalogue with filters', Demo: Catalogue },
    {
      title: 'Bar only',
      Demo: () => <ActiveFilters value={{ ...emptyProductFilter(RANGE), categories: ['Lighting'], minRating: 4 }} onChange={() => {}} priceRange={RANGE} categories={CATEGORIES} count={2} sort="featured" onSortChange={() => {}} className="w-full" />,
    },
  ],
}
