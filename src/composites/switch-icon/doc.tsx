import { useState } from 'react'
import { Bell, BellSlash, Bookmark, BookmarkFill, Eye, EyeSlash, Heart, HeartFill, Pin, PinFill, Star, StarFill } from '@gravity-ui/icons'
import type { CompositeDoc } from '../types'
import { SwitchIcon } from './component'

function Muted() {
  const [muted, setMuted] = useState(false)
  return (
    <div className="flex items-center gap-2">
      <SwitchIcon off={<Bell />} on={<BellSlash />} aria-label="Mute alerts" isSelected={muted} onChange={setMuted} animation="slide-up" tone="danger" />
      <span className="text-sm text-muted">{muted ? 'Alerts muted' : 'Alerts on'}</span>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'switch-icon',
  name: 'SwitchIcon',
  group: 'Inputs & feedback',
  description: 'An icon toggle that animates between two icons (star → filled star, bell → muted bell). It is a HeroUI ToggleButton, so it is a real toggle; four animations, all off with reduced motion.',
  covers: ['Tabler switch-icon'],
  builtFrom: ['ToggleButton', '@gravity-ui/icons'],
  props: [
    {
      component: 'SwitchIcon',
      rows: [
        { name: 'off / on', type: 'ReactNode', description: 'The two icons.' },
        { name: 'aria-label', type: 'string', description: 'Required; the pressed state is announced by the toggle.' },
        { name: 'isSelected / defaultSelected / onChange', type: 'boolean', description: 'As on ToggleButton.' },
        { name: 'animation', type: '"fade" | "scale" | "flip" | "slide-up"', default: '"scale"', description: 'How the icons swap.' },
        { name: 'tone', type: '"accent" | "success" | "warning" | "danger"', default: '"warning"', description: 'Colour of the on icon.' },
        { name: 'size', type: '"sm" | "md" | "lg"', default: '"sm"', description: 'Button size.' },
      ],
    },
  ],
  a11y: ['A ToggleButton with aria-pressed; icons are aria-hidden so the label is the only name.'],
  demos: [
    {
      title: 'Animations',
      Demo: () => (
        <div className="flex items-center gap-2">
          <SwitchIcon off={<Star />} on={<StarFill />} aria-label="Star (scale)" defaultSelected />
          <SwitchIcon off={<Heart />} on={<HeartFill />} aria-label="Like (fade)" animation="fade" tone="danger" />
          <SwitchIcon off={<Bookmark />} on={<BookmarkFill />} aria-label="Save (flip)" animation="flip" tone="accent" />
          <SwitchIcon off={<Pin />} on={<PinFill />} aria-label="Pin (slide up)" animation="slide-up" tone="success" />
          <SwitchIcon off={<Eye />} on={<EyeSlash />} aria-label="Hide (scale)" tone="accent" size="md" />
        </div>
      ),
    },
    { title: 'Controlled', Demo: Muted },
  ],
}
