import { Card } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { PHOTOS } from '../_demo/art'
import { Image } from '../image/component'
import { Carousel } from './component'

const FEATURES = [
  { title: 'Date ranges everywhere', text: 'Pick 15 minutes or two weeks; every chart follows.' },
  { title: 'Recharts, HeroUI style', text: 'Smooth areas, soft grids and tooltip cards.' },
  { title: 'Roles that make sense', text: 'Move permissions between roles in one view.' },
  { title: 'Mentions in chat', text: 'Type @ to bring a teammate into the thread.' },
  { title: 'Keyboard first', text: 'Every picker works without a mouse.' },
]

export const doc: CompositeDoc = {
  slug: 'carousel',
  name: 'Carousel',
  group: 'Data display',
  description: 'Slides on native scroll-snap (swipe, trackpad and keyboard scroll just work) with arrows, dots, several slides per view and accessible autoplay with a pause button.',
  covers: ['AntD Carousel', 'Tabler carousel'],
  builtFrom: ['Button', 'CSS scroll-snap', '@gravity-ui/icons'],
  props: [
    {
      component: 'Carousel',
      rows: [
        { name: 'children', type: 'ReactNode', description: 'One child per slide.' },
        { name: 'aria-label', type: 'string', description: 'Required name of the carousel region.' },
        { name: 'slidesPerView', type: '1 | 2 | 3', default: '1', description: 'From 640px wide up; phones show one.' },
        { name: 'autoplay', type: 'number', description: 'Milliseconds per slide; pauses on hover and focus and adds a pause button.' },
        { name: 'loop', type: 'boolean', default: 'true', description: 'Wrap around at the ends.' },
        { name: 'showArrows / showDots', type: 'boolean', default: 'true', description: 'Controls.' },
        { name: 'gap', type: 'number', default: '16', description: 'Space between slides in px.' },
      ],
    },
  ],
  a11y: [
    'A region with aria-roledescription="carousel"; each slide is a group named "2 of 5" and off-screen slides are inert.',
    'Autoplay stops on hover or focus and has a visible pause button; the live region is polite only while paused.',
  ],
  demos: [
    {
      title: 'Photos with autoplay',
      Demo: () => (
        <Carousel aria-label="Photos" autoplay={4000} className="w-full max-w-2xl">
          {PHOTOS.slice(0, 5).map((p) => (
            <Image key={p.id} src={p.src} alt={p.alt} ratio="16 / 9" caption={p.alt} loading="eager" />
          ))}
        </Carousel>
      ),
    },
    {
      title: 'Cards, three per view',
      Demo: () => (
        <Carousel aria-label="What's new" slidesPerView={3} loop={false} className="w-full">
          {FEATURES.map((f) => (
            <Card key={f.title} className="h-full">
              <Card.Header>
                <Card.Title>{f.title}</Card.Title>
                <Card.Description>{f.text}</Card.Description>
              </Card.Header>
            </Card>
          ))}
        </Carousel>
      ),
    },
  ],
}
