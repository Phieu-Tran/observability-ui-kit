import { useState } from 'react'
import { toast } from '@heroui/react'
import { PRODUCT_REVIEWS, PRODUCTS } from '../_demo/products'
import type { BlockDoc } from '../types'
import { ProductDetail, ProductGallery, ProductReviews } from './component'

const LAMP = PRODUCTS[0]
const TOTE = PRODUCTS[3]

function Detail() {
  const [wished, setWished] = useState(false)
  return (
    <ProductDetail
      name={LAMP.name}
      price={LAMP.price}
      rating={LAMP.rating}
      reviews={LAMP.reviews}
      badge={LAMP.badge}
      description={<p>{LAMP.blurb} An aluminium arm, a fabric shade and a dimmer in the cable.</p>}
      images={LAMP.images.map((src, i) => ({ src, alt: `${LAMP.name} in ${LAMP.colors[i].label}` }))}
      colors={LAMP.colors}
      colorImage={Object.fromEntries(LAMP.colors.map((c, i) => [c.id, i]))}
      perks={['Free delivery in 2–4 days', 'Free returns for 30 days', '2-year warranty']}
      sections={[
        { id: 'details', title: 'Details', content: 'Height 46 cm, shade 28 cm. E27 bulb, 2700 K LED included.' },
        { id: 'shipping', title: 'Shipping and returns', content: 'Ships from Ho Chi Minh City. Return it in its box within 30 days.' },
      ]}
      wished={wished}
      onToggleWishlist={setWished}
      onAddToCart={async ({ quantity, color }) => {
        await new Promise((r) => setTimeout(r, 400))
        toast.success(`${quantity} × ${LAMP.name} (${color}) added`)
      }}
    />
  )
}

export const doc: BlockDoc = {
  slug: 'product-detail',
  name: 'ProductDetail / ProductGallery / ProductReviews',
  group: 'Commerce',
  description: 'The product page: a gallery with thumbnails and full-screen view, name, rating linking to the reviews, price with sale, colour swatches that switch the picture, sizes with sold-out ones crossed out, quantity, Add to cart with a confirmation, perks and detail sections. ProductReviews shows the average, a bar per star and the reviews.',
  covers: ['Tailwind Plus product overviews and reviews', 'Shopify product page', 'Amazon review summary'],
  builtFrom: ['RadioGroup', 'NumberField', 'Button', 'Accordion', 'ProgressBar', 'Avatar', 'Chip', 'Rating', 'Lightbox'],
  props: [
    {
      component: 'ProductDetail',
      rows: [
        { name: 'name / price / compareAt / currency / badge / description', type: '…', description: 'The h1 and the price block.' },
        { name: 'images / colors / colorImage', type: '{ src, alt }[] / ProductColor[] / Record<colorId, index>', description: 'Choosing a colour shows its picture.' },
        { name: 'sizes / unavailableSizes', type: 'string[]', description: 'Add to cart waits for a size; sold-out sizes are disabled.' },
        { name: 'rating / reviews / reviewsHref', type: 'number / number / string', default: 'reviewsHref: "#reviews"', description: 'Links to ProductReviews.' },
        { name: 'onAddToCart', type: '({ quantity, color, size }) => Promise', description: 'Shows “Added” when it resolves.' },
        { name: 'perks / sections / onToggleWishlist / wished / inStock', type: '…', description: 'Delivery lines, accordion, heart, sold out.' },
      ],
    },
    { component: 'ProductGallery', rows: [{ name: 'images / index / onIndexChange', type: '{ src, alt }[] / number', description: 'Thumbnails are a radio group (arrow keys); the big picture opens a Lightbox.' }] },
    { component: 'ProductReviews', rows: [{ name: 'reviews / average / total / distribution / onWrite / footer', type: 'ProductReview[] / … ', description: 'Average and star bars come from the reviews unless given.' }] },
  ],
  a11y: ['Colour and size pickers are radio groups with visible focus; sold-out sizes are disabled, not just crossed out.', 'The Added message is a status; the star bars are named progress bars.'],
  demos: [
    { title: 'Product page', Demo: Detail },
    { title: 'Gallery alone', Demo: () => <ProductGallery className="max-w-sm" images={TOTE.images.map((src, i) => ({ src, alt: `${TOTE.name}, ${TOTE.colors[i].label}` }))} /> },
    { title: 'Reviews', Demo: () => <ProductReviews reviews={PRODUCT_REVIEWS} average={4.7} total={412} distribution={[0.78, 0.14, 0.05, 0.02, 0.01]} onWrite={() => toast('Write a review')} /> },
  ],
}
