'use client'

import type { ReactNode } from 'react'
import { Button, Checkbox, CheckboxGroup, Disclosure, DisclosureGroup, Label, ListBox, Radio, RadioGroup, Select, Slider, Switch, Tag, TagGroup } from '@heroui/react'
import { StarFill } from '@gravity-ui/icons'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'
import { useFormatPrice, type Product } from '../product-card/component'

export interface ProductFilterValue {
  categories: string[]
  price: [number, number]
  colors: string[]
  /** 0 = any. */
  minRating: number
  inStockOnly: boolean
}

export type ProductSort = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest'

/** An empty filter for a price range. */
export const emptyProductFilter = (price: [number, number]): ProductFilterValue => ({ categories: [], price, colors: [], minRating: 0, inStockOnly: false })

/** Applies the filter and the sort to a list of products (client-side catalogues; send the value to your API otherwise). */
export function filterProducts<P extends Product>(products: P[], f: ProductFilterValue, sort: ProductSort = 'featured'): P[] {
  const out = products.filter(
    (p) =>
      (!f.categories.length || (p.category && f.categories.includes(p.category))) &&
      p.price >= f.price[0] &&
      p.price <= f.price[1] &&
      (!f.colors.length || p.colors?.some((c) => f.colors.includes(c.id))) &&
      (p.rating ?? 0) >= f.minRating &&
      (!f.inStockOnly || p.inStock !== false),
  )
  if (sort === 'price-asc') out.sort((a, b) => a.price - b.price)
  else if (sort === 'price-desc') out.sort((a, b) => b.price - a.price)
  else if (sort === 'rating') out.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
  else if (sort === 'newest') out.reverse()
  return out
}

export interface ProductFiltersProps extends DomProps {
  value: ProductFilterValue
  onChange: (value: ProductFilterValue) => void
  /** Categories with how many products each has. */
  categories: { id: string; label: string; count?: number }[]
  colors?: { id: string; label: string; swatch: string }[]
  /** Lowest and highest price of the catalogue. */
  priceRange: [number, number]
  currency?: string
  /** Sections open at first; default all. */
  defaultExpanded?: string[]
  className?: string
}

/** Facets for a catalogue: categories with counts, a price range, colours, a minimum rating and in stock only, in collapsible sections (Shopify / Tailwind Plus category filters). */
export function ProductFilters({ value, onChange, categories, colors = [], priceRange, currency = 'USD', defaultExpanded, className, ...rest }: ProductFiltersProps) {
  const { t } = useKitI18n()
  const price = useFormatPrice(currency)
  const set = (patch: Partial<ProductFilterValue>) => onChange({ ...value, ...patch })
  const section = (id: string, title: string, body: ReactNode) => (
    <Disclosure id={id} className="border-b border-separator py-1 last:border-b-0">
      <Disclosure.Heading>
        <Button slot="trigger" variant="ghost" className="w-full justify-between px-0 font-medium">
          {title}
          <Disclosure.Indicator />
        </Button>
      </Disclosure.Heading>
      <Disclosure.Content>
        <Disclosure.Body className="pb-3">{body}</Disclosure.Body>
      </Disclosure.Content>
    </Disclosure>
  )
  return (
    <aside {...rest} aria-label={t('shop.filters')} className={`flex w-full flex-col ${className ?? ''}`}>
      <DisclosureGroup allowsMultipleExpanded defaultExpandedKeys={defaultExpanded ?? ['category', 'price', 'color', 'rating', 'stock']}>
        {section(
          'category',
          t('shop.category'),
          <CheckboxGroup aria-label={t('shop.category')} value={value.categories} onChange={(v) => set({ categories: v })}>
            {categories.map((c) => (
              <Checkbox key={c.id} value={c.id}>
                <Checkbox.Content>
                  <Checkbox.Control>
                    <Checkbox.Indicator />
                  </Checkbox.Control>
                  <span className="flex flex-1 justify-between gap-2">
                    {c.label}
                    {c.count !== undefined && <span className="text-xs text-muted tabular-nums">{c.count}</span>}
                  </span>
                </Checkbox.Content>
              </Checkbox>
            ))}
          </CheckboxGroup>,
        )}
        {section(
          'price',
          t('shop.price'),
          <Slider aria-label={t('shop.price')} minValue={priceRange[0]} maxValue={priceRange[1]} step={1} value={value.price} onChange={(v) => set({ price: v as [number, number] })} formatOptions={{ style: 'currency', currency, maximumFractionDigits: 0 }}>
            <div className="mb-2 flex justify-between text-xs text-muted tabular-nums">
              <span>{price(value.price[0])}</span>
              <span>{price(value.price[1])}</span>
            </div>
            <Slider.Track>
              <Slider.Fill />
              <Slider.Thumb index={0} />
              <Slider.Thumb index={1} />
            </Slider.Track>
          </Slider>,
        )}
        {colors.length > 0 &&
          section(
            'color',
            t('shop.color'),
            <div className="flex flex-wrap gap-2" role="group" aria-label={t('shop.color')}>
              {colors.map((c) => {
                const on = value.colors.includes(c.id)
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={on}
                    aria-label={c.label}
                    title={c.label}
                    onClick={() => set({ colors: on ? value.colors.filter((x) => x !== c.id) : [...value.colors, c.id] })}
                    className={`size-8 rounded-full ring-1 ring-separator outline-none ring-offset-2 ring-offset-background focus-visible:ring-2 focus-visible:ring-focus ${on ? 'ring-2 ring-accent' : ''}`}
                    style={{ background: c.swatch }}
                  />
                )
              })}
            </div>,
          )}
        {section(
          'rating',
          t('shop.rating'),
          <RadioGroup aria-label={t('shop.rating')} value={String(value.minRating)} onChange={(v) => set({ minRating: Number(v) })}>
            {[0, 4, 3].map((r) => (
              <Radio key={r} value={String(r)}>
                <Radio.Content>
                  <Radio.Control>
                    <Radio.Indicator />
                  </Radio.Control>
                  {r ? (
                    <span className="flex items-center gap-1">
                      {r}
                      <StarFill className="size-3.5 text-warning" aria-hidden />
                      {t('shop.andUp')}
                    </span>
                  ) : (
                    t('shop.anyRating')
                  )}
                </Radio.Content>
              </Radio>
            ))}
          </RadioGroup>,
        )}
        {section(
          'stock',
          t('shop.availability'),
          <Switch isSelected={value.inStockOnly} onChange={(v) => set({ inStockOnly: v })}>
            <Switch.Content>
              <Switch.Control>
                <Switch.Thumb />
              </Switch.Control>
              {t('shop.inStockOnly')}
            </Switch.Content>
          </Switch>,
        )}
      </DisclosureGroup>
    </aside>
  )
}

export interface ActiveFiltersProps extends DomProps {
  value: ProductFilterValue
  onChange: (value: ProductFilterValue) => void
  priceRange: [number, number]
  categories: { id: string; label: string }[]
  colors?: { id: string; label: string }[]
  currency?: string
  /** Number of results, shown before the chips. */
  count?: number
  sort?: ProductSort
  onSortChange?: (s: ProductSort) => void
  className?: string
}

/** The bar over the results: how many, the filters in use as removable chips with Clear all, and the sort order. */
export function ActiveFilters({ value, onChange, priceRange, categories, colors = [], currency = 'USD', count, sort, onSortChange, className, ...rest }: ActiveFiltersProps) {
  const { t, number } = useKitI18n()
  const price = useFormatPrice(currency)
  const chips: { id: string; label: string; clear: () => ProductFilterValue }[] = [
    ...value.categories.map((c) => ({ id: `cat:${c}`, label: categories.find((x) => x.id === c)?.label ?? c, clear: () => ({ ...value, categories: value.categories.filter((x) => x !== c) }) })),
    ...(value.price[0] > priceRange[0] || value.price[1] < priceRange[1] ? [{ id: 'price', label: `${price(value.price[0])} – ${price(value.price[1])}`, clear: () => ({ ...value, price: priceRange }) }] : []),
    ...value.colors.map((c) => ({ id: `color:${c}`, label: colors.find((x) => x.id === c)?.label ?? c, clear: () => ({ ...value, colors: value.colors.filter((x) => x !== c) }) })),
    ...(value.minRating ? [{ id: 'rating', label: t('shop.ratingChip', { n: value.minRating }), clear: () => ({ ...value, minRating: 0 }) }] : []),
    ...(value.inStockOnly ? [{ id: 'stock', label: t('shop.inStockOnly'), clear: () => ({ ...value, inStockOnly: false }) }] : []),
  ]
  return (
    <div {...rest} className={`flex flex-wrap items-center gap-2 ${className ?? ''}`}>
      {count !== undefined && (
        <span className="text-sm text-muted" aria-live="polite">
          {t('shop.results', { count: number(count) })}
        </span>
      )}
      {chips.length > 0 && (
        <>
          <TagGroup aria-label={t('shop.activeFilters')} size="sm" onRemove={(keys) => [...keys].forEach((k) => onChange(chips.find((c) => c.id === k)!.clear()))}>
            <TagGroup.List className="flex flex-wrap gap-1.5">
              {chips.map((c) => (
                <Tag key={c.id} id={c.id} textValue={c.label}>
                  {c.label}
                </Tag>
              ))}
            </TagGroup.List>
          </TagGroup>
          <Button size="sm" variant="ghost" onPress={() => onChange({ categories: [], price: priceRange, colors: [], minRating: 0, inStockOnly: false })}>
            {t('shop.clearAll')}
          </Button>
        </>
      )}
      {onSortChange && (
        <Select aria-label={t('shop.sort')} selectedKey={sort} onSelectionChange={(k) => onSortChange(k as ProductSort)} className="ms-auto w-48">
          <Label className="sr-only">{t('shop.sort')}</Label>
          <Select.Trigger>
            <Select.Value />
            <Select.Indicator />
          </Select.Trigger>
          <Select.Popover>
            <ListBox>
              {(['featured', 'price-asc', 'price-desc', 'rating', 'newest'] as const).map((s) => (
                <ListBox.Item key={s} id={s} textValue={t(`shop.sort.${s}` as 'shop.sort.featured')}>
                  {t(`shop.sort.${s}` as 'shop.sort.featured')}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              ))}
            </ListBox>
          </Select.Popover>
        </Select>
      )}
    </div>
  )
}
