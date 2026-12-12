// Demo catalogue for the commerce blocks and the Shop pages. Pictures are generated SVG, so nothing is downloaded.
// The colours are picture and product content (a lamp is "sage"), not UI colours, so they are written out on purpose.

export interface DemoColor {
  id: string
  label: string
  swatch: string
}

export interface DemoProduct {
  id: string
  name: string
  category: string
  price: number
  compareAt?: number
  rating: number
  reviews: number
  badge?: string
  colors: DemoColor[]
  sizes?: string[]
  inStock: boolean
  images: string[]
  blurb: string
}

const COLORS: Record<string, DemoColor> = {
  sand: { id: 'sand', label: 'Sand', swatch: '#d8c3a5' },
  sage: { id: 'sage', label: 'Sage', swatch: '#9caf88' },
  ink: { id: 'ink', label: 'Ink', swatch: '#2b2d42' },
  clay: { id: 'clay', label: 'Clay', swatch: '#c97b5a' },
  sky: { id: 'sky', label: 'Sky', swatch: '#8ecae6' },
  snow: { id: 'snow', label: 'Snow', swatch: '#f1f1ee' },
}

type Shape = 'lamp' | 'mug' | 'chair' | 'bag' | 'plant' | 'speaker'

/** A simple product shot: a soft backdrop, the object, and its shadow. */
export function productArt(shape: Shape, color: string, bg: string, w = 800, h = 800): string {
  const objects: Record<Shape, string> = {
    lamp: `<rect x="390" y="300" width="20" height="300" rx="10" fill="#555"/><path d="M260 320 L540 320 L470 170 L330 170 Z" fill="${color}"/><ellipse cx="400" cy="610" rx="120" ry="22" fill="#444"/>`,
    mug: `<rect x="280" y="300" width="220" height="260" rx="36" fill="${color}"/><path d="M500 360 h40 a50 50 0 0 1 0 120 h-40" fill="none" stroke="${color}" stroke-width="30"/>`,
    chair: `<rect x="270" y="230" width="260" height="200" rx="40" fill="${color}"/><rect x="250" y="420" width="300" height="70" rx="30" fill="${color}"/><rect x="280" y="480" width="22" height="140" fill="#555"/><rect x="498" y="480" width="22" height="140" fill="#555"/>`,
    bag: `<rect x="250" y="320" width="300" height="300" rx="40" fill="${color}"/><path d="M320 330 v-50 a80 80 0 0 1 160 0 v50" fill="none" stroke="#444" stroke-width="18"/>`,
    plant: `<path d="M330 560 h140 l-20 90 h-100 z" fill="${color}"/><path d="M400 560 C 330 470 300 380 340 300 C 390 360 410 450 400 560 C 420 440 470 340 520 320 C 540 420 470 500 400 560" fill="#5b8c51"/>`,
    speaker: `<rect x="290" y="220" width="220" height="400" rx="40" fill="${color}"/><circle cx="400" cy="500" r="70" fill="#333"/><circle cx="400" cy="330" r="34" fill="#333"/>`,
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice"><rect width="800" height="800" fill="${bg}"/><ellipse cx="400" cy="650" rx="200" ry="26" fill="#000" opacity=".08"/>${objects[shape]}</svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const make = (id: string, name: string, category: string, shape: Shape, price: number, colors: string[], extra: Partial<DemoProduct> = {}): DemoProduct => ({
  id,
  name,
  category,
  price,
  rating: 4.4,
  reviews: 128,
  inStock: true,
  colors: colors.map((c) => COLORS[c]),
  images: colors.map((c, i) => productArt(shape, COLORS[c].swatch, ['#f4efe6', '#eef3ee', '#eceff5', '#f6ece8'][i % 4])),
  blurb: 'Made to last, easy to love.',
  ...extra,
})

export const PRODUCTS: DemoProduct[] = [
  make('lamp-arc', 'Arc desk lamp', 'Lighting', 'lamp', 89, ['sand', 'sage', 'ink'], { rating: 4.7, reviews: 412, badge: 'Best seller', blurb: 'Warm, dimmable light that stays out of your eyes.' }),
  make('mug-stone', 'Stone mug', 'Kitchen', 'mug', 24, ['clay', 'snow', 'ink'], { rating: 4.5, reviews: 233, compareAt: 32, badge: 'Sale' }),
  make('chair-lounge', 'Lounge chair', 'Furniture', 'chair', 420, ['sage', 'sand'], { rating: 4.8, reviews: 96, sizes: ['Standard', 'Wide'], blurb: 'Deep seat, oak legs, washable cover.' }),
  make('bag-tote', 'Market tote', 'Bags', 'bag', 58, ['sand', 'ink', 'clay'], { rating: 4.3, reviews: 187, sizes: ['S', 'M', 'L'] }),
  make('plant-pot', 'Terracotta planter', 'Home', 'plant', 36, ['clay', 'snow'], { rating: 4.1, reviews: 64, inStock: false }),
  make('speaker-one', 'One speaker', 'Audio', 'speaker', 199, ['ink', 'snow', 'sky'], { rating: 4.6, reviews: 351, compareAt: 249, badge: 'Sale' }),
  make('lamp-mini', 'Mini clamp lamp', 'Lighting', 'lamp', 49, ['ink', 'sky'], { rating: 4.2, reviews: 58 }),
  make('mug-travel', 'Travel mug', 'Kitchen', 'mug', 32, ['sky', 'ink'], { rating: 3.9, reviews: 41, badge: 'New' }),
  make('chair-desk', 'Task chair', 'Furniture', 'chair', 310, ['ink', 'snow'], { rating: 4.4, reviews: 140 }),
]

export const PRODUCT_REVIEWS = [
  { id: 'r1', author: 'Mai Tran', rating: 5, title: 'Exactly the light I wanted', body: 'Warm at night, bright enough to read. The dimmer is smooth and the base is heavy, so it never tips.', date: new Date(2026, 10, 28), verified: true },
  { id: 'r2', author: 'Duc Nguyen', rating: 4, title: 'Great, but the cable is short', body: 'Looks lovely on my desk. I needed an extension cord to reach the socket.', date: new Date(2026, 10, 14), verified: true },
  { id: 'r3', author: 'Lena Weber', rating: 5, title: 'Second one for the bedroom', body: 'Bought another for the nightstand.', date: new Date(2026, 9, 30) },
  { id: 'r4', author: 'Omar Haddad', rating: 3, title: 'Fine', body: 'Does the job. The sage colour is lighter than in the photos.', date: new Date(2026, 9, 2), verified: true },
]
