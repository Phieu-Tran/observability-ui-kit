// Generated sample artwork (SVG data URLs), so demos and the demo app need no image CDN.
// The colours here are picture content, not UI colours, so they are written out on purpose.

const PALETTES = [
  ['#fde68a', '#fb923c', '#be185d', '#4c1d95', '#1e1b4b'], // dusk
  ['#e0f2fe', '#7dd3fc', '#0284c7', '#075985', '#082f49'], // ocean
  ['#ecfccb', '#86efac', '#16a34a', '#166534', '#052e16'], // forest
  ['#fef3c7', '#fcd34d', '#d97706', '#92400e', '#451a03'], // desert
  ['#fae8ff', '#f0abfc', '#c026d3', '#6b21a8', '#2e1065'], // orchid
  ['#f1f5f9', '#cbd5e1', '#64748b', '#334155', '#0f172a'], // fog
]

function rng(seed: number) {
  let s = (seed * 9301 + 49297) % 233280
  return () => (s = (s * 9301 + 49297) % 233280) / 233280
}

/** A small landscape: sky gradient, sun, three mountain ridges. */
export function artwork(seed: number, width = 800, height = 600): string {
  const r = rng(seed + 1)
  const p = PALETTES[seed % PALETTES.length]
  const ridge = (base: number, amp: number, color: string) => {
    const pts: string[] = [`0,${height}`]
    const n = 7
    for (let i = 0; i <= n; i++) pts.push(`${Math.round((i / n) * width)},${Math.round(base + (r() - 0.5) * amp)}`)
    pts.push(`${width},${height}`)
    return `<polygon points="${pts.join(' ')}" fill="${color}"/>`
  }
  const sunX = Math.round(width * (0.2 + r() * 0.6))
  const sunY = Math.round(height * (0.25 + r() * 0.2))
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[1]}"/></linearGradient></defs>
<rect width="${width}" height="${height}" fill="url(#s)"/>
<circle cx="${sunX}" cy="${sunY}" r="${Math.round(Math.min(width, height) * 0.09)}" fill="#fff" fill-opacity="0.85"/>
${ridge(height * 0.55, height * 0.25, p[2])}
${ridge(height * 0.7, height * 0.2, p[3])}
${ridge(height * 0.85, height * 0.12, p[4])}
</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export interface Photo {
  id: string
  src: string
  alt: string
  width: number
  height: number
}

const SIZES: [number, number][] = [
  [800, 600],
  [600, 800],
  [800, 800],
  [800, 500],
  [600, 900],
  [900, 600],
]
const PLACES = ['Ha Long Bay at dusk', 'Sapa terraces', 'Da Lat pine hills', 'Mui Ne dunes', 'Hoi An lanterns', 'Fansipan in fog', 'Phong Nha caves', 'Cat Ba coast', 'Ba Na hills', 'Mekong delta']

export const PHOTOS: Photo[] = PLACES.map((alt, i) => {
  const [width, height] = SIZES[i % SIZES.length]
  return { id: `p${i}`, src: artwork(i, width, height), alt, width, height }
})
