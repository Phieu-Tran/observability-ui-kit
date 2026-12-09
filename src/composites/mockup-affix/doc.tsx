import { Button, Card } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { PHOTOS } from '../_demo/art'
import { Affix, MockupBrowser } from './component'

export const doc: CompositeDoc = {
  slug: 'mockup-affix',
  name: 'MockupBrowser / Affix',
  group: 'Layout',
  description: 'MockupBrowser frames a screenshot or live preview in a browser window. Affix sticks content to the top while scrolling and knows when it is stuck, so it can gain a shadow.',
  covers: ['Tabler / daisyUI mockup-browser', 'AntD Affix'],
  builtFrom: ['semantic tokens', 'CSS sticky + IntersectionObserver'],
  props: [
    {
      component: 'MockupBrowser',
      rows: [
        { name: 'children', type: 'ReactNode', description: 'The page inside the window.' },
        { name: 'url', type: 'string', default: '"acme.io"', description: 'Address bar text.' },
      ],
    },
    {
      component: 'Affix',
      rows: [
        { name: 'children', type: 'ReactNode | (stuck) => ReactNode', description: 'Content; a function receives the stuck state.' },
        { name: 'offsetTop', type: 'number', default: '0', description: 'Distance from the top when stuck.' },
        { name: 'stuckClassName', type: 'string', description: 'Classes while stuck, e.g. a shadow.' },
        { name: 'onChange', type: '(stuck) => void', description: 'Called when it sticks or unsticks.' },
      ],
    },
  ],
  a11y: ['The browser chrome is decorative (aria-hidden); only your content is read.', 'Affix changes position only, not reading order.'],
  demos: [
    {
      title: 'MockupBrowser',
      Demo: () => (
        <MockupBrowser url="status.acme.io" className="w-full max-w-2xl">
          <img src={PHOTOS[1].src} alt="Status page preview" className="block aspect-video w-full object-cover" />
        </MockupBrowser>
      ),
    },
    {
      title: 'Affix (scroll the page)',
      Demo: () => (
        <div className="flex w-full flex-col gap-3">
          <Affix offsetTop={64} stuckClassName="shadow-overlay">
            {(stuck) => (
              <Card className="flex-row items-center justify-between gap-3 p-3">
                <span className="text-sm font-medium">{stuck ? 'Stuck under the header' : 'Scroll down: this bar sticks'}</span>
                <Button size="sm">Save</Button>
              </Card>
            )}
          </Affix>
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-surface-secondary" />
          ))}
        </div>
      ),
    },
  ],
}
