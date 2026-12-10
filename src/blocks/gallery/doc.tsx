import { PHOTOS } from '../../composites/_demo/art'
import type { BlockDoc } from '../types'
import { Gallery } from './component'

const ITEMS = PHOTOS.map((p) => ({ ...p, caption: p.alt }))

export const doc: BlockDoc = {
  slug: 'gallery',
  name: 'Gallery',
  group: 'Content',
  description: 'Pictures in a masonry (each keeps its shape) or an even grid (cropped to one ratio). Any picture opens full screen with ← / → browsing, thumbnails, captions and optional download.',
  covers: ['Tailwind Plus image grids', 'Tabler gallery', 'AntD Image.PreviewGroup'],
  builtFrom: ['Image', 'Lightbox', 'Masonry'],
  props: [
    {
      component: 'Gallery',
      rows: [
        { name: 'items', type: '{ id; src; alt; caption?; width; height }[]', description: 'Natural sizes keep the layout stable while pictures load.' },
        { name: 'aria-label', type: 'string', description: 'Names the list of pictures.' },
        { name: 'layout', type: '"masonry" | "grid"', default: '"masonry"', description: 'Grid crops to `ratio` and fits tiles of at least `minTileWidth`.' },
        { name: 'ratio / minTileWidth / columns', type: 'string / string / { base, sm?, md?, lg?, xl? }', default: '"4 / 3" / "12rem"', description: 'Grid tile shape and size; masonry columns by width.' },
        { name: 'captions / download / header', type: 'boolean / boolean / ReactNode', default: 'captions: true', description: 'Captions under pictures; download in the full-screen view; a line above.' },
      ],
    },
  ],
  a11y: ['Each picture is a button named "Open …" from its alt text; the full-screen view is a dialog with ← / → and Escape.', 'Write real alt text: it names the buttons and the slides.'],
  demos: [
    { title: 'Masonry album', Demo: () => <Gallery aria-label="Field trip" items={ITEMS} download header={`Design / Field trip · ${ITEMS.length} pictures. Open one; ← / → to browse.`} /> },
    { title: 'Even grid without captions', Demo: () => <Gallery aria-label="Thumbnails" layout="grid" ratio="1 / 1" minTileWidth="8rem" captions={false} items={ITEMS.slice(0, 8)} /> },
  ],
}
