'use client'

import { useState, type ReactNode } from 'react'
import { Image, Lightbox } from '../../composites/image/component'
import { Masonry } from '../../composites/masonry/component'
import type { DomProps } from '../../composites/_dom/dom'

export interface GalleryItem {
  id: string
  src: string
  /** Describes the picture; empty only for purely decorative images. */
  alt: string
  caption?: string
  /** Natural size, to keep the aspect ratio while loading. */
  width: number
  height: number
}

export interface GalleryProps extends DomProps {
  items: GalleryItem[]
  'aria-label': string
  /** Masonry keeps each picture's shape; grid crops them to one ratio. */
  layout?: 'masonry' | 'grid'
  /** Ratio of grid tiles. */
  ratio?: string
  /** Masonry columns by container width. */
  columns?: { base: number; sm?: number; md?: number; lg?: number; xl?: number }
  /** Smallest grid tile; the grid fits as many as the width allows. */
  minTileWidth?: string
  /** Show captions under the pictures. */
  captions?: boolean
  /** Allow downloading from the full-screen view. */
  download?: boolean
  /** A line above the pictures: album name, count, how to browse. */
  header?: ReactNode
  className?: string
}

/** Pictures in a masonry or even grid that open full screen with ← / → browsing and thumbnails (Tailwind Plus image grids, Tabler gallery). */
export function Gallery({ items, 'aria-label': ariaLabel, layout = 'masonry', ratio = '4 / 3', columns = { base: 2, md: 3, xl: 4 }, minTileWidth = '12rem', captions = true, download, header, className, ...rest }: GalleryProps) {
  const [open, setOpen] = useState<number | null>(null)
  const tile = (it: GalleryItem, i: number) => (
    <Image src={it.src} alt={it.alt} ratio={layout === 'grid' ? ratio : `${it.width} / ${it.height}`} zoomOnHover onPress={() => setOpen(i)} pressLabel={`Open ${it.alt || `picture ${i + 1}`}`} caption={captions ? it.caption : undefined} />
  )
  return (
    <div {...rest} className={['flex w-full flex-col gap-3', className].filter(Boolean).join(' ')}>
      {header && <div className="text-sm text-muted">{header}</div>}
      {layout === 'masonry' ? (
        <Masonry aria-label={ariaLabel} items={items} getKey={(it) => it.id} columns={columns} gap={12} render={tile} />
      ) : (
        <ul aria-label={ariaLabel} className="grid gap-3" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(${minTileWidth}, 100%), 1fr))` }}>
          {items.map((it, i) => (
            <li key={it.id}>{tile(it, i)}</li>
          ))}
        </ul>
      )}
      <Lightbox items={items.map((it) => ({ src: it.src, alt: it.alt, caption: it.caption, download }))} index={open} onIndexChange={setOpen} />
    </div>
  )
}
