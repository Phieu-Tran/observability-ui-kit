'use client'

import { useState, type ReactNode } from 'react'
import { Accordion, Avatar, Button, Chip, Label, NumberField, ProgressBar, Radio, RadioGroup } from '@heroui/react'
import { CircleCheckFill, Heart, HeartFill, ShoppingCart } from '@gravity-ui/icons'
import { Lightbox } from '../../composites/image/component'
import { Rating } from '../../composites/rating/component'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'
import { useFormatPrice, type ProductColor } from '../product-card/component'

export interface ProductGalleryProps extends DomProps {
  images: { src: string; alt: string }[]
  /** Controlled shown image (e.g. follows the chosen colour). */
  index?: number
  onIndexChange?: (i: number) => void
  className?: string
}

/** The pictures of a product: a big one, thumbnails to switch (arrow keys too), and a full-screen view on click. */
export function ProductGallery({ images, index: indexProp, onIndexChange, className, ...rest }: ProductGalleryProps) {
  const { t } = useKitI18n()
  const [own, setOwn] = useState(0)
  const index = Math.min(indexProp ?? own, images.length - 1)
  const [zoom, setZoom] = useState<number | null>(null)
  const set = (i: number) => {
    if (indexProp === undefined) setOwn(i)
    onIndexChange?.(i)
  }
  const cur = images[index]
  return (
    <div {...rest} className={`flex flex-col gap-3 ${className ?? ''}`}>
      <button type="button" className="overflow-hidden rounded-3xl bg-default outline-none focus-visible:ring-2 focus-visible:ring-focus" onClick={() => setZoom(index)} aria-label={t('shop.zoom', { alt: cur?.alt ?? '' })}>
        {cur && <img src={cur.src} alt={cur.alt} className="aspect-square w-full object-cover" />}
      </button>
      {images.length > 1 && (
        <div
          role="radiogroup"
          aria-label={t('shop.pictures')}
          className="-m-1 flex gap-2 overflow-x-auto p-1"
          onKeyDown={(e) => {
            const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
            if (!d) return
            e.preventDefault()
            const rtl = getComputedStyle(e.currentTarget).direction === 'rtl' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
            const next = (index + (rtl ? -d : d) + images.length) % images.length
            set(next)
            ;(e.currentTarget.children[next] as HTMLElement | undefined)?.focus()
          }}
        >
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              role="radio"
              aria-checked={i === index}
              aria-label={img.alt}
              tabIndex={i === index ? 0 : -1}
              onClick={() => set(i)}
              className={`size-16 shrink-0 overflow-hidden rounded-xl bg-default outline-none ring-offset-2 ring-offset-background focus-visible:ring-2 focus-visible:ring-focus ${i === index ? 'ring-2 ring-accent' : 'opacity-80 hover:opacity-100'}`}
            >
              <img src={img.src} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <Lightbox items={images} index={zoom} onIndexChange={setZoom} />
    </div>
  )
}

export interface ProductDetailProps extends DomProps {
  name: string
  price: number
  compareAt?: number
  currency?: string
  rating?: number
  reviews?: number
  /** Where "n reviews" links (an anchor to ProductReviews). */
  reviewsHref?: string
  badge?: string
  description?: ReactNode
  images: { src: string; alt: string }[]
  colors?: ProductColor[]
  sizes?: string[]
  /** Sizes out of stock. */
  unavailableSizes?: string[]
  inStock?: boolean
  /** "Free delivery in 2–4 days", "Free returns for 30 days". */
  perks?: ReactNode[]
  /** Accordion sections under the buttons: Details, Shipping, Care. */
  sections?: { id: string; title: string; content: ReactNode }[]
  onAddToCart: (choice: { quantity: number; color?: string; size?: string }) => void | Promise<void>
  onToggleWishlist?: (wished: boolean) => void
  wished?: boolean
  /** Image to show for each colour (index into `images`). */
  colorImage?: Record<string, number>
  className?: string
}

/** A product page: gallery, name, rating, price, colour and size pickers, quantity, Add to cart, perks and detail sections (Tailwind Plus product overviews, Shopify product page). */
export function ProductDetail({
  name,
  price: amount,
  compareAt,
  currency = 'USD',
  rating,
  reviews,
  reviewsHref = '#reviews',
  badge,
  description,
  images,
  colors = [],
  sizes = [],
  unavailableSizes = [],
  inStock = true,
  perks = [],
  sections = [],
  onAddToCart,
  onToggleWishlist,
  wished,
  colorImage,
  className,
  ...rest
}: ProductDetailProps) {
  const { t } = useKitI18n()
  const price = useFormatPrice(currency)
  const [color, setColor] = useState(colors[0]?.id)
  const [size, setSize] = useState<string | undefined>()
  const [qty, setQty] = useState(1)
  const [img, setImg] = useState(0)
  const [busy, setBusy] = useState(false)
  const [added, setAdded] = useState(false)
  const needsSize = sizes.length > 0 && !size
  const off = compareAt && compareAt > amount ? Math.round((1 - amount / compareAt) * 100) : 0

  return (
    <div {...rest} className={`grid gap-8 lg:grid-cols-2 ${className ?? ''}`}>
      <ProductGallery images={images} index={img} onIndexChange={setImg} />
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          {badge && (
            <Chip size="sm" variant="soft" color="accent" className="self-start">
              {badge}
            </Chip>
          )}
          <h1 className="text-3xl font-semibold tracking-tight">{name}</h1>
          {rating !== undefined && (
            <a href={reviewsHref} className="flex items-center gap-2 self-start text-sm text-muted hover:underline">
              <Rating readOnly value={rating} size="sm" label={t('shop.rating')} showValue />
              {reviews !== undefined && <span>{t('shop.reviews', { count: reviews })}</span>}
            </a>
          )}
          <p className="flex items-baseline gap-3">
            <span className={`text-2xl font-semibold tabular-nums ${off ? 'text-danger' : ''}`}>{price(amount)}</span>
            {off > 0 && (
              <>
                <s className="text-muted tabular-nums">
                  <span className="sr-only">{t('shop.was')} </span>
                  {price(compareAt!)}
                </s>
                <Chip size="sm" color="danger" variant="soft">
                  −{off}%
                </Chip>
              </>
            )}
          </p>
        </div>
        {description && <div className="text-sm text-muted">{description}</div>}
        {colors.length > 0 && (
          <RadioGroup
            value={color}
            onChange={(v) => {
              setColor(v)
              if (colorImage?.[v] !== undefined) setImg(colorImage[v])
            }}
          >
            <Label>
              {t('shop.color')}: <span className="font-normal text-muted">{colors.find((c) => c.id === color)?.label}</span>
            </Label>
            <div className="flex flex-wrap gap-3 p-1">
              {colors.map((c) => (
                <Radio key={c.id} value={c.id} aria-label={c.label} className="group/swatch">
                  <Radio.Content>
                    <span className="sr-only">
                      <Radio.Control>
                        <Radio.Indicator />
                      </Radio.Control>
                    </span>
                    <span className="block size-8 rounded-full ring-1 ring-separator ring-offset-2 ring-offset-background group-data-[selected=true]/swatch:ring-2 group-data-[selected=true]/swatch:ring-accent group-data-[focus-visible=true]/swatch:ring-2 group-data-[focus-visible=true]/swatch:ring-focus" style={{ background: c.swatch }} />
                  </Radio.Content>
                </Radio>
              ))}
            </div>
          </RadioGroup>
        )}
        {sizes.length > 0 && (
          <RadioGroup value={size ?? null} onChange={setSize} isRequired>
            <Label>{t('shop.size')}</Label>
            <div className="flex flex-wrap gap-2">
              {sizes.map((s) => {
                const out = unavailableSizes.includes(s)
                return (
                  <Radio key={s} value={s} isDisabled={out} className="group/size">
                    <Radio.Content>
                      <span className="sr-only">
                        <Radio.Control>
                          <Radio.Indicator />
                        </Radio.Control>
                      </span>
                      <span className={`flex h-10 min-w-12 items-center justify-center rounded-xl border px-3 text-sm group-data-[selected=true]/size:border-accent group-data-[selected=true]/size:bg-accent-soft group-data-[focus-visible=true]/size:ring-2 group-data-[focus-visible=true]/size:ring-focus ${out ? 'border-separator text-muted line-through' : 'border-separator'}`}>{s}</span>
                    </Radio.Content>
                  </Radio>
                )
              })}
            </div>
          </RadioGroup>
        )}
        <div className="flex flex-wrap items-end gap-3">
          <NumberField value={qty} onChange={setQty} minValue={1} maxValue={99} className="w-32">
            <Label>{t('shop.quantity')}</Label>
            <NumberField.Group>
              <NumberField.DecrementButton />
              <NumberField.Input />
              <NumberField.IncrementButton />
            </NumberField.Group>
          </NumberField>
          <Button
            size="lg"
            className="flex-1"
            isDisabled={!inStock || needsSize}
            isPending={busy}
            onPress={async () => {
              setBusy(true)
              try {
                await onAddToCart({ quantity: qty, color, size })
                setAdded(true)
              } finally {
                setBusy(false)
              }
            }}
          >
            <ShoppingCart />
            {!inStock ? t('shop.soldOut') : needsSize ? t('shop.pickSize') : t('shop.add')}
          </Button>
          {onToggleWishlist && (
            <Button size="lg" variant="secondary" isIconOnly aria-label={wished ? t('shop.unwish', { name }) : t('shop.wish', { name })} aria-pressed={Boolean(wished)} onPress={() => onToggleWishlist(!wished)}>
              {wished ? <HeartFill className="text-danger" /> : <Heart />}
            </Button>
          )}
        </div>
        <p role="status" className="min-h-5 text-sm text-success">
          {added && (
            <span className="flex items-center gap-1.5">
              <CircleCheckFill aria-hidden />
              {t('shop.added', { count: qty })}
            </span>
          )}
        </p>
        {perks.length > 0 && (
          <ul className="flex flex-col gap-2 rounded-2xl bg-surface-secondary p-4 text-sm">
            {perks.map((p, i) => (
              <li key={i} className="flex items-center gap-2">
                <CircleCheckFill className="size-4 shrink-0 text-success" aria-hidden />
                {p}
              </li>
            ))}
          </ul>
        )}
        {sections.length > 0 && (
          <Accordion allowsMultipleExpanded>
            {sections.map((s) => (
              <Accordion.Item key={s.id} id={s.id}>
                <Accordion.Heading>
                  <Accordion.Trigger>
                    {s.title}
                    <Accordion.Indicator />
                  </Accordion.Trigger>
                </Accordion.Heading>
                <Accordion.Panel>
                  <Accordion.Body className="text-sm text-muted">{s.content}</Accordion.Body>
                </Accordion.Panel>
              </Accordion.Item>
            ))}
          </Accordion>
        )}
      </div>
    </div>
  )
}

export interface ProductReview {
  id: string
  author: string
  rating: number
  title?: string
  body: ReactNode
  date: Date
  verified?: boolean
}

export interface ProductReviewsProps extends DomProps {
  reviews: ProductReview[]
  /** Average and count when there are more reviews than loaded. */
  average?: number
  total?: number
  /** Share of reviews per star, 5 to 1 (0–1); default from `reviews`. */
  distribution?: number[]
  onWrite?: () => void
  /** Under the list: Load more. */
  footer?: ReactNode
  className?: string
}

/** Ratings and reviews: the average, a bar per star, a Write a review button and the reviews with verified badges (Tailwind Plus reviews, Amazon review summary). */
export function ProductReviews({ reviews, average, total, distribution, onWrite, footer, className, id = 'reviews', ...rest }: ProductReviewsProps) {
  const { t, date, number } = useKitI18n()
  const count = total ?? reviews.length
  const avg = average ?? (reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0)
  const dist = distribution ?? [5, 4, 3, 2, 1].map((s) => (reviews.length ? reviews.filter((r) => Math.round(r.rating) === s).length / reviews.length : 0))
  return (
    <section {...rest} id={id} aria-labelledby={`${id}-title`} className={`grid gap-8 lg:grid-cols-[18rem_1fr] ${className ?? ''}`}>
      <div className="flex flex-col gap-4">
        <h2 id={`${id}-title`} className="text-xl font-semibold">
          {t('shop.reviewsTitle')}
        </h2>
        <div className="flex items-center gap-3">
          <span className="text-4xl font-semibold tabular-nums">{number(avg, { maximumFractionDigits: 1 })}</span>
          <span className="flex flex-col gap-1 text-sm text-muted">
            <Rating readOnly value={avg} label={t('shop.rating')} />
            {t('shop.reviews', { count })}
          </span>
        </div>
        <ul className="flex flex-col gap-1.5" aria-label={t('shop.breakdown')}>
          {[5, 4, 3, 2, 1].map((s, i) => (
            <li key={s} className="flex items-center gap-2 text-sm">
              <span className="w-10 shrink-0 tabular-nums">{t('shop.stars', { n: s })}</span>
              <ProgressBar aria-label={t('shop.starShare', { n: s })} value={Math.round((dist[i] ?? 0) * 100)} size="sm" className="flex-1">
                <ProgressBar.Track>
                  <ProgressBar.Fill />
                </ProgressBar.Track>
              </ProgressBar>
              <span className="w-10 shrink-0 text-end text-xs text-muted tabular-nums">{Math.round((dist[i] ?? 0) * 100)}%</span>
            </li>
          ))}
        </ul>
        {onWrite && (
          <Button variant="secondary" onPress={onWrite}>
            {t('shop.write')}
          </Button>
        )}
      </div>
      <div className="flex flex-col">
        <ul className="flex flex-col divide-y divide-separator">
          {reviews.map((r) => (
            <li key={r.id} className="flex flex-col gap-2 py-5 first:pt-0">
              <div className="flex items-center gap-3">
                <Avatar size="sm">
                  <Avatar.Fallback>{r.author.split(' ').map((w) => w[0]).slice(0, 2).join('')}</Avatar.Fallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{r.author}</span>
                  <span className="flex items-center gap-2 text-xs text-muted">
                    <time dateTime={r.date.toISOString()}>{date(r.date)}</time>
                    {r.verified && <span className="text-success">{t('shop.verified')}</span>}
                  </span>
                </div>
              </div>
              <Rating readOnly value={r.rating} size="sm" label={t('shop.rating')} />
              {r.title && <h3 className="text-sm font-semibold">{r.title}</h3>}
              <div className="text-sm text-muted">{r.body}</div>
            </li>
          ))}
        </ul>
        {footer}
      </div>
    </section>
  )
}
