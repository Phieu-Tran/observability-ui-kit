import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Breadcrumbs, Button, Drawer, toast } from '@heroui/react'
import { Funnel } from '@gravity-ui/icons'
import { PRODUCT_REVIEWS, PRODUCTS, type DemoProduct } from '../../../blocks/_demo/products'
import { EmptyBlock } from '../../../blocks/empty-block/component'
import { ProductGrid, type Product } from '../../../blocks/product-card/component'
import { ProductDetail, ProductReviews } from '../../../blocks/product-detail/component'
import { ActiveFilters, emptyProductFilter, filterProducts, ProductFilters, type ProductSort } from '../../../blocks/product-filters/component'
import { SiteLayout } from '../../layout/SiteLayout'

export const toProduct = (p: DemoProduct): Product => ({
  id: p.id,
  name: p.name,
  price: p.price,
  compareAt: p.compareAt,
  image: p.images[0],
  rating: p.rating,
  reviews: p.reviews,
  badge: p.badge,
  colors: p.colors,
  inStock: p.inStock,
  category: p.category,
  href: `/shop/${p.id}`,
})

const ALL = PRODUCTS.map(toProduct)
const RANGE: [number, number] = [0, 500]
const CATEGORIES = [...new Set(ALL.map((p) => p.category!))].map((c) => ({ id: c, label: c, count: ALL.filter((p) => p.category === c).length }))
const COLORS = [...new Map(PRODUCTS.flatMap((p) => p.colors).map((c) => [c.id, c])).values()]

/** The Acme store: filters in a sidebar (a drawer on phones), the active filters and sort, and the product grid. */
export function Shop() {
  const [filter, setFilter] = useState(emptyProductFilter(RANGE))
  const [sort, setSort] = useState<ProductSort>('featured')
  const [wish, setWish] = useState<string[]>([])
  const [drawer, setDrawer] = useState(false)
  const shown = useMemo(() => filterProducts(ALL, filter, sort), [filter, sort])
  const filters = <ProductFilters value={filter} onChange={setFilter} categories={CATEGORIES} colors={COLORS} priceRange={RANGE} />
  return (
    <SiteLayout>
      <div className="mx-auto max-w-7xl px-4 py-10">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Acme store</h1>
            <p className="text-muted">Desk gear for calmer on-call nights. Free delivery over $50.</p>
          </div>
          <Button variant="secondary" className="lg:hidden" onPress={() => setDrawer(true)}>
            <Funnel />
            Filters
          </Button>
        </header>
        <div className="grid gap-8 lg:grid-cols-[15rem_1fr]">
          <div className="hidden lg:block">{filters}</div>
          <div className="flex flex-col gap-4">
            <ActiveFilters value={filter} onChange={setFilter} priceRange={RANGE} categories={CATEGORIES} colors={COLORS} count={shown.length} sort={sort} onSortChange={setSort} />
            <ProductGrid
              products={shown}
              columns={3}
              wishlist={wish}
              onToggleWishlist={(p, on) => setWish((w) => (on ? [...w, p.id] : w.filter((x) => x !== p.id)))}
              onAddToCart={(p) => toast.success(`${p.name} added to your cart`)}
              emptyState={<EmptyBlock icon={<Funnel />} title="Nothing matches these filters" description="Remove a filter or two." actions={<Button onPress={() => setFilter(emptyProductFilter(RANGE))}>Clear filters</Button>} />}
            />
          </div>
        </div>
      </div>
      <Drawer>
        <Drawer.Backdrop isOpen={drawer} onOpenChange={setDrawer}>
          <Drawer.Content placement="left">
            <Drawer.Dialog>
              <Drawer.CloseTrigger />
              <Drawer.Header>
                <Drawer.Heading>Filters</Drawer.Heading>
              </Drawer.Header>
              <Drawer.Body>{filters}</Drawer.Body>
              <Drawer.Footer>
                <Button slot="close" fullWidth>
                  Show {shown.length} products
                </Button>
              </Drawer.Footer>
            </Drawer.Dialog>
          </Drawer.Content>
        </Drawer.Backdrop>
      </Drawer>
    </SiteLayout>
  )
}

/** One product: gallery, choices and Add to cart, reviews, and more from the same category. */
export function ProductPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const p = PRODUCTS.find((x) => x.id === id)
  const [wished, setWished] = useState(false)
  if (!p) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-3xl px-4 py-16">
          <EmptyBlock title="This product is gone" description="It may have sold out for good." actions={<Button onPress={() => navigate('/shop')}>Back to the store</Button>} />
        </div>
      </SiteLayout>
    )
  }
  const more = ALL.filter((x) => x.category === p.category && x.id !== p.id).concat(ALL.filter((x) => x.category !== p.category)).slice(0, 4)
  return (
    <SiteLayout>
      <div className="mx-auto flex max-w-6xl flex-col gap-14 px-4 py-8">
        <div className="flex flex-col gap-6">
          <Breadcrumbs>
            <Breadcrumbs.Item href="/shop">Store</Breadcrumbs.Item>
            <Breadcrumbs.Item href="/shop">{p.category}</Breadcrumbs.Item>
            <Breadcrumbs.Item>{p.name}</Breadcrumbs.Item>
          </Breadcrumbs>
          <ProductDetail
            key={p.id}
            name={p.name}
            price={p.price}
            compareAt={p.compareAt}
            rating={p.rating}
            reviews={p.reviews}
            badge={p.badge}
            inStock={p.inStock}
            description={<p>{p.blurb}</p>}
            images={p.images.map((src, i) => ({ src, alt: `${p.name} in ${p.colors[i]?.label ?? ''}` }))}
            colors={p.colors}
            colorImage={Object.fromEntries(p.colors.map((c, i) => [c.id, i]))}
            sizes={p.sizes}
            unavailableSizes={p.sizes ? [p.sizes[p.sizes.length - 1]] : undefined}
            perks={['Free delivery over $50, in 2–4 days', 'Free returns for 30 days', '2-year warranty']}
            sections={[
              { id: 'details', title: 'Details', content: 'Designed in Ho Chi Minh City. Recycled packaging.' },
              { id: 'shipping', title: 'Shipping and returns', content: 'Orders before 14:00 ship the same day. Return it in its box within 30 days.' },
            ]}
            wished={wished}
            onToggleWishlist={setWished}
            onAddToCart={async ({ quantity }) => {
              await new Promise((r) => setTimeout(r, 300))
              toast.success(`${quantity} × ${p.name} added`, { actionProps: { children: 'View cart', onPress: () => navigate('/cart') } })
            }}
          />
        </div>
        <ProductReviews reviews={PRODUCT_REVIEWS} average={p.rating} total={p.reviews} distribution={[0.72, 0.18, 0.06, 0.03, 0.01]} onWrite={() => toast('Thanks! Reviews open after delivery.')} />
        <section aria-labelledby="more" className="flex flex-col gap-4">
          <h2 id="more" className="text-xl font-semibold">
            You may also like
          </h2>
          <ProductGrid products={more} onAddToCart={(x) => toast.success(`${x.name} added to your cart`)} />
        </section>
      </div>
    </SiteLayout>
  )
}
