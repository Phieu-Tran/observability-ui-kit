import { useState } from 'react'
import type { CompositeDoc } from '../types'
import { PHOTOS } from '../_demo/art'
import { Image, Lightbox } from './component'

function Gallery() {
  const [open, setOpen] = useState<number | null>(null)
  const items = PHOTOS.slice(0, 6)
  return (
    <>
      <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((p, i) => (
          <Image key={p.id} src={p.src} alt={p.alt} ratio="4 / 3" zoomOnHover onPress={() => setOpen(i)} />
        ))}
      </div>
      <Lightbox items={items.map((p) => ({ src: p.src, alt: p.alt, caption: p.alt, download: true }))} index={open} onIndexChange={setOpen} />
    </>
  )
}

export const doc: CompositeDoc = {
  slug: 'image',
  name: 'Image + Lightbox',
  group: 'Data display',
  description: 'An image with a HeroUI Skeleton while loading, a fallback on error, fixed ratios, hover zoom and captions; plus a full-screen Lightbox with arrows, keyboard, thumbnails and download.',
  covers: ['AntD Image', 'AntD Image.PreviewGroup', 'Tabler gallery / lightbox'],
  builtFrom: ['Skeleton', 'Modal (full)', 'Button', 'CloseButton', '@gravity-ui/icons'],
  props: [
    {
      component: 'Image',
      rows: [
        { name: 'src / alt', type: 'string', description: 'Alt is required; it names the button when the image opens a preview.' },
        { name: 'ratio', type: 'string', description: 'CSS aspect-ratio such as "4 / 3"; the image covers or fits it.' },
        { name: 'fit', type: '"cover" | "contain"', default: '"cover"', description: 'How the image fills the ratio box.' },
        { name: 'radius', type: '"none" | "md" | "xl" | "2xl"', default: '"xl"', description: 'Corner radius.' },
        { name: 'caption / fallback', type: 'ReactNode', description: 'Figure caption; content shown when loading fails.' },
        { name: 'zoomOnHover', type: 'boolean', default: 'false', description: 'Gentle scale on hover (off with reduced motion).' },
        { name: 'onPress / pressLabel', type: '() => void / string', description: 'Turns the image into a button, e.g. to open a Lightbox.' },
      ],
    },
    {
      component: 'Lightbox',
      rows: [
        { name: 'items', type: '{ src, alt, caption?, download? }[]', description: 'Images to browse.' },
        { name: 'index / onIndexChange', type: 'number | null', description: 'Open item; null closes.' },
        { name: 'showThumbnails', type: 'boolean', default: 'true', description: 'Strip of thumbnails under the image.' },
      ],
    },
  ],
  a11y: ['Pressable images are real buttons named "Open {alt}".', 'The Lightbox is a HeroUI modal named "{alt}, 3 of 10"; ← / → browse, Home / End jump, Esc closes and focus returns.'],
  demos: [
    { title: 'Gallery with Lightbox', Demo: Gallery },
    {
      title: 'Ratios, captions and a broken image',
      Demo: () => (
        <div className="grid w-full gap-4 sm:grid-cols-3">
          <Image src={PHOTOS[1].src} alt={PHOTOS[1].alt} ratio="1 / 1" caption="1:1, cover" />
          <Image src={PHOTOS[4].src} alt={PHOTOS[4].alt} ratio="1 / 1" fit="contain" caption="1:1, contain" />
          <Image src="/does-not-exist.png" alt="Missing screenshot" ratio="1 / 1" caption="Fails gracefully" />
        </div>
      ),
    },
  ],
}
