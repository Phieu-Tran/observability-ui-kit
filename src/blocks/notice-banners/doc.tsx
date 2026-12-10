import { useState } from 'react'
import { Button, toast } from '@heroui/react'
import type { BlockDoc } from '../types'
import { CookieBanner, TrialBanner } from './component'

function Cookies() {
  const [open, setOpen] = useState(true)
  return open ? (
    <CookieBanner
      position="inline"
      isOpen
      policyHref="#cookies"
      onAcceptAll={() => {
        setOpen(false)
        toast('All cookies accepted')
      }}
      onRejectNonEssential={() => {
        setOpen(false)
        toast('Only essential cookies')
      }}
      onSettings={() => void toast('Cookie settings')}
    />
  ) : (
    <Button variant="secondary" onPress={() => setOpen(true)}>
      Show the banner again
    </Button>
  )
}

export const doc: BlockDoc = {
  slug: 'notice-banners',
  name: 'CookieBanner / TrialEndedBanner',
  group: 'Notices',
  description: 'Notices about the account or the visit. CookieBanner asks for consent with "Reject non-essential" exactly as easy as "Accept all". TrialBanner warns while trial days remain, then becomes the page shown when the trial has ended, keeping data and pointing to plans and export.',
  covers: ['Tailwind Plus banners and cookie notices', 'Tabler trial ended page', 'AntD Alert banner'],
  builtFrom: ['Banner', 'Result', 'Card', 'Button', 'Link'],
  props: [
    {
      component: 'CookieBanner',
      rows: [
        { name: 'isOpen', type: 'boolean', description: 'Until the visitor chooses; store the choice yourself.' },
        { name: 'onAcceptAll / onRejectNonEssential / onSettings', type: '() => void', description: 'Both main choices have the same weight; settings is optional.' },
        { name: 'policyHref / text', type: 'string / ReactNode', description: 'Say what is used and why, in one sentence.' },
        { name: 'position', type: '"fixed" | "inline"', default: '"fixed"', description: 'Bottom of the screen, or in the page flow.' },
      ],
    },
    {
      component: 'TrialBanner',
      rows: [
        { name: 'state / daysLeft', type: '"ending" | "ended" / number', description: 'Warning tone from 3 days left.' },
        { name: 'onChoosePlan / onExport / onDismiss', type: '() => void', description: 'Ending can be dismissed; ended offers export.' },
        { name: 'retention / children', type: 'string / ReactNode', default: 'retention: "30 days"', description: 'How long data is kept; content under the ended state (plans).' },
      ],
    },
  ],
  a11y: ['The cookie notice is a named region, not a modal: the page stays usable and nothing is pre-selected.', 'The trial warning is announced as a status (an alert from 3 days left).'],
  demos: [
    { title: 'Cookie consent', Demo: Cookies },
    {
      title: 'Trial ending and ended',
      Demo: () => (
        <div className="flex w-full flex-col gap-8">
          <TrialBanner state="ending" daysLeft={3} onChoosePlan={() => void toast('Pricing')} onDismiss={() => {}} />
          <TrialBanner state="ended" onChoosePlan={() => void toast('Pricing')} onExport={() => void toast('Export started')} />
        </div>
      ),
    },
  ],
}
