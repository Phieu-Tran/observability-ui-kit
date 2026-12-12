'use client'

import type { ReactNode } from 'react'
import { Button, Card, Chip, Link } from '@heroui/react'
import { Heart, HeartFill, ShoppingCart } from '@gravity-ui/icons'
import { Rating } from '../../composites/rating/component'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface ProductColor {
  id: string
  label: string
  /** CSS colour of the swatch (product content, not a UI colour). */
  swatch: string
}

export interface Product {
  id: string
  name: string
  price: number
  /** Old price, shown struck through. */
  compareAt?: number
  image: string
  /** Alt text of the image; default the product name. */
  imageAlt?: string
  rating?: number
  reviews?: number
  /** "New", "Sale", "Best seller". */
  badge?: string
  colors?: ProductColor[]
  inStock?: boolean
  /** Link to the product page. */
  href?: string
  category?: string
}

/** Formats a price in the locale's way ("$1,099.00", "1.099.000 ₫"). */
export function useFormatPrice(currency = 'USD') {
  const { number } = useKitI18n()
  return (v: number) => number(v, { style: 'currency', currency, maximumFractionDigits: Number.isInteger(v) ? 0 : 2 })
}

export interface ProductCardProps extends DomProps {
  product: Product
  currency?: string
  onAddToCart?: (product: Product) => void
  /** Shows a heart toggle. */
  onToggleWishlist?: (product: Product, wished: boolean) => void
  wished?: boolean
  /** grid: image on top · list: image beside the text. */
  layout?: 'grid' | 'list'
  /** Extra content under the price (delivery, a note). */
  footer?: ReactNode
  className?: string
}

/** A product in a catalogue: picture, badge, name linking to its page, rating, price with the old one, colours, Add to cart and a wishlist heart (Tailwind Plus product lists, Shopify cards). */
export function ProductCard({ product: p, currency = 'USD', onAddToCart, onToggleWishlist, wished, layout = 'grid', footer, className, ...rest }: ProductCardProps) {
  const { t } = useKitI18n()
  const price = useFormatPrice(currency)
  const off = p.compareAt && p.compareAt > p.price ? Math.round((1 - p.price / p.compareAt) * 100) : 0
  const soldOut = p.inStock === false
  const list = layout === 'list'
  return (
    <Card {...rest} className={`group/product relative overflow-hidden p-0 ${list ? 'flex-row' : ''} ${className ?? ''}`}>
      <div className={`relative shrink-0 overflow-hidden bg-default ${list ? 'w-36 sm:w-48' : 'aspect-square w-full'}`}>
        <img src={p.image} alt={p.imageAlt ?? p.name} loading="lazy" className={`size-full object-cover transition-transform duration-300 motion-safe:group-hover/product:scale-105 ${soldOut ? 'opacity-60' : ''}`} />
        <div className="absolute start-2 top-2 flex flex-col items-start gap-1">
          {soldOut ? (
            <Chip size="sm" variant="primary">
              {t('shop.soldOut')}
            </Chip>
          ) : (
            p.badge && (
              <Chip size="sm" color={off ? 'danger' : 'accent'} variant="primary">
                {off ? `−${off}%` : p.badge}
              </Chip>
            )
          )}
        </div>
        {onToggleWishlist && (
          <Button
            isIconOnly
            size="sm"
            variant="secondary"
            aria-label={wished ? t('shop.unwish', { name: p.name }) : t('shop.wish', { name: p.name })}
            aria-pressed={Boolean(wished)}
            onPress={() => onToggleWishlist(p, !wished)}
            className="absolute end-2 top-2 z-[1] rounded-full"
          >
            {wished ? <HeartFill className="text-danger" /> : <Heart />}
          </Button>
        )}
      </div>
      <Card.Content className={`flex flex-1 flex-col gap-1.5 p-4 ${list ? 'justify-center' : ''}`}>
        {p.category && <span className="text-xs text-muted">{p.category}</span>}
        <h3 className="text-sm font-medium">
          {p.href ? (
            <Link href={p.href} className="text-foreground no-underline after:absolute after:inset-0 hover:underline">
              {p.name}
            </Link>
          ) : (
            p.name
          )}
        </h3>
        {p.rating !== undefined && (
          <span className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
            <Rating readOnly value={p.rating} size="sm" label={t('shop.rating')} />
            {p.reviews !== undefined && <span>({p.reviews})</span>}
          </span>
        )}
        <span className="flex items-baseline gap-2">
          <span className={`font-semibold tabular-nums ${off ? 'text-danger' : ''}`}>{price(p.price)}</span>
          {off > 0 && (
            <s className="text-xs text-muted tabular-nums">
              <span className="sr-only">{t('shop.was')} </span>
              {price(p.compareAt!)}
            </s>
          )}
        </span>
        {p.colors && p.colors.length > 0 && (
          <span className="flex items-center gap-1.5" aria-label={t('shop.colors', { colors: p.colors.map((c) => c.label).join(', ') })} role="img">
            {p.colors.map((c) => (
              <span key={c.id} className="size-3.5 rounded-full ring-1 ring-separator" style={{ background: c.swatch }} />
            ))}
          </span>
        )}
        {footer}
        {onAddToCart && (
          <Button size="sm" variant={list ? 'primary' : 'secondary'} className={`relative z-[1] mt-2 ${list ? 'self-start' : 'w-full'}`} isDisabled={soldOut} onPress={() => onAddToCart(p)} aria-label={t('shop.addNamed', { name: p.name })}>
            <ShoppingCart />
            {soldOut ? t('shop.soldOut') : t('shop.add')}
          </Button>
        )}
      </Card.Content>
    </Card>
  )
}

export interface ProductGridProps extends Omit<ProductCardProps, 'product' | 'wished' | 'layout' | 'footer'> {
  products: Product[]
  'aria-label'?: string
  /** Ids on the wishlist. */
  wishlist?: string[]
  layout?: 'grid' | 'list'
  /** Cards per row on wide screens (3 beside a filter sidebar). */
  columns?: 3 | 4
  emptyState?: ReactNode
}

/** Products in a responsive grid (or a list), each a ProductCard. */
export function ProductGrid({ products, 'aria-label': ariaLabel, wishlist = [], layout = 'grid', columns = 4, emptyState, className, ...card }: ProductGridProps) {
  const { t } = useKitI18n()
  if (!products.length) return <>{emptyState ?? <p className="py-10 text-center text-sm text-muted">{t('shop.empty')}</p>}</>
  return (
    <ul aria-label={ariaLabel ?? t('shop.products')} className={`grid gap-4 ${layout === 'list' ? 'grid-cols-1' : columns === 3 ? 'grid-cols-2 lg:grid-cols-3' : 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4'} ${className ?? ''}`}>
      {products.map((p) => (
        <li key={p.id} className="flex">
          <ProductCard product={p} wished={wishlist.includes(p.id)} layout={layout} className="w-full" {...card} />
        </li>
      ))}
    </ul>
  )
}
