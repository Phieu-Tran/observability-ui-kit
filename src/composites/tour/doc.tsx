import { useState } from 'react'
import { Button, Card } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { Tour } from './component'

function Demo() {
  const [open, setOpen] = useState(false)
  const [done, setDone] = useState(false)
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button onPress={() => setOpen(true)}>Start tour</Button>
        <Button variant="secondary" data-tour-demo="upload">
          Upload
        </Button>
        <Button variant="secondary" data-tour-demo="share">
          Share
        </Button>
        {done && <span className="text-sm text-success">Tour finished</span>}
      </div>
      <Card data-tour-demo="card" className="max-w-sm">
        <Card.Header>
          <Card.Title>Storage</Card.Title>
          <Card.Description>42 GB of 100 GB used</Card.Description>
        </Card.Header>
      </Card>
      <Tour
        isOpen={open}
        onOpenChange={setOpen}
        onFinish={() => setDone(true)}
        steps={[
          { title: 'Welcome', description: 'Three quick stops. Esc skips at any time.' },
          { target: '[data-tour-demo="upload"]', title: 'Upload files', description: 'Drop files anywhere or use this button.' },
          { target: '[data-tour-demo="share"]', title: 'Share a link', description: 'Links expire after 7 days unless you pin them.' },
          { target: '[data-tour-demo="card"]', title: 'Watch your storage', description: 'You get an email at 80%.', placement: 'end' },
        ]}
      />
    </div>
  )
}

function WhatsNew() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        What's new in 2.15
      </Button>
      <Tour
        isOpen={open}
        onOpenChange={setOpen}
        steps={[
          { title: 'Gallery view in Files', description: 'Browse images in a masonry grid and open them full screen.' },
          { title: 'Resizable inbox', description: 'Drag the divider, or focus it and use the arrow keys.' },
          { title: 'Guided tours', description: 'Like this one. Esc closes it any time.' },
        ]}
      />
    </>
  )
}

export const doc: CompositeDoc = {
  slug: 'tour',
  name: 'Tour',
  group: 'Inputs & feedback',
  description: 'A guided product tour: the page dims, a spotlight follows each target, and a step card offers Back, Next and Skip with a progress indicator. Targets scroll into view and are tracked on scroll and resize.',
  covers: ['AntD Tour', 'onboarding walkthroughs'],
  builtFrom: ['Button', 'CloseButton', 'overlay tokens (--backdrop)', 'portal'],
  props: [
    {
      component: 'Tour',
      rows: [
        { name: 'steps', type: '{ target?, title, description?, placement? }[]', description: 'target is a CSS selector or a function; none centres the card.' },
        { name: 'isOpen / onOpenChange', type: 'boolean', description: 'Controlled visibility.' },
        { name: 'onFinish', type: '() => void', description: 'After Done on the last step (not on skip).' },
        { name: 'padding', type: 'number', default: '8', description: 'Space around the spotlight in px.' },
      ],
    },
  ],
  a11y: ['The step card is a modal dialog named by its title and described by its text; focus moves in, Tab stays inside, Esc skips and focus returns to where it was.', 'Movement and smooth scrolling are off with reduced motion.'],
  demos: [
    { title: 'Four steps', Demo },
    { title: "What's new (no targets, centred)", Demo: WhatsNew },
  ],
}
