import { useState } from 'react'
import { toast } from '@heroui/react'
import { PRODUCTS } from '../_demo/products'
import type { BlockDoc } from '../types'
import { ProductCard, ProductGrid, type Product } from './component'

export const toProduct = (p: (typeof PRODUCTS)[number]): Product => ({ id: p.id, name: p.name, price: p.price, compareAt: p.compareAt, image: p.images[0], rating: p.rating, reviews: p.reviews, badge: p.badge, colors: p.colors, inStock: p.inStock, category: p.category })

function Grid() {
  const [wish, setWish] = useState<string[]>(['chair-lounge'])
  return (
    <ProductGrid
      products={PRODUCTS.slice(0, 8).map(toProduct)}
      wishlist={wish}
      onToggleWishlist={(p, on) => setWish((w) => (on ? [...w, p.id] : w.filter((x) => x !== p.id)))}
      onAddToCart={(p) => toast.success(`${p.name} added to your cart`)}
    />
  )
}

export const doc: BlockDoc = {
  slug: 'product-card',
  name: 'ProductCard / ProductGrid',
  group: 'Commerce',
  description: 'A product in a catalogue: picture (zoom on hover), badge or sale percentage, name linking to its page, rating, price with the old one struck through, colour dots, Add to cart and a wishlist heart. Sold-out products say so. ProductGrid lays cards out in a grid or a list.',
  covers: ['Tailwind Plus product lists', 'Shopify product cards', 'AntD Card product examples'],
  builtFrom: ['Card', 'Chip', 'Button', 'Link', 'Rating'],
  props: [
    {
      component: 'ProductCard',
      rows: [
        { name: 'product', type: '{ id, name, price, compareAt?, image, imageAlt?, rating?, reviews?, badge?, colors?, inStock?, href?, category? }', description: 'href makes the whole card a link to the product page.' },
        { name: 'currency', type: 'string', default: '"USD"', description: 'Price format follows the locale.' },
        { name: 'onAddToCart / onToggleWishlist / wished', type: 'callbacks / boolean', description: 'Shows the buttons.' },
        { name: 'layout / footer', type: '"grid" | "list" / ReactNode', default: '"grid"', description: 'Image on top or beside; extra text under the price.' },
      ],
    },
    { component: 'ProductGrid', rows: [{ name: 'products / wishlist / layout / emptyState', type: 'Product[] / string[] / "grid" | "list" / ReactNode', description: 'Plus every ProductCard callback.' }] },
  ],
  a11y: ['The name is the link and covers the card; Add to cart and the heart stay separate buttons named after the product.', 'Old prices are announced as “Was …”; colours are listed in words.'],
  demos: [
    { title: 'Grid with wishlist', Demo: Grid },
    { title: 'List layout', Demo: () => <div className="flex w-full max-w-2xl flex-col gap-3">{PRODUCTS.slice(1, 4).map((p) => <ProductCard key={p.id} product={toProduct(p)} layout="list" onAddToCart={() => toast('Added')} />)}</div> },
  ],
}
