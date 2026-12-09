import { Button, Link } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { Banner } from './component'

export const doc: CompositeDoc = {
  slug: 'banner',
  name: 'Banner',
  group: 'Inputs & feedback',
  description: 'A one-line announcement across the page or a section: product news, cookie consent, trial ending, maintenance, outages.',
  covers: ['Tabler banner', 'Tabler cookie banner', 'Tabler trial ended', 'AntD Alert banner'],
  builtFrom: ['CloseButton', 'Button', 'Link', 'semantic soft colors'],
  props: [
    {
      component: 'Banner',
      rows: [
        { name: 'tone', type: '"accent" | "neutral" | "success" | "warning" | "danger"', default: '"accent"', description: 'Color and default icon.' },
        { name: 'title / children', type: 'ReactNode', description: 'Bold lead and text.' },
        { name: 'action', type: 'ReactNode', description: 'Link or button.' },
        { name: 'dismissible / onDismiss', type: 'boolean / () => void', description: 'Close button.' },
        { name: 'icon', type: 'ReactNode | false', description: 'Custom icon or none.' },
        { name: 'rounded', type: 'boolean', default: 'false', description: 'Rounded corners for in-page use.' },
      ],
    },
  ],
  a11y: ['warning/danger use role="alert", others role="status".', 'The close button is labelled “Dismiss”.'],
  demos: [
    {
      title: 'Tones',
      Demo: () => (
        <div className="flex w-full flex-col gap-2">
          <Banner title="New:" rounded action={<Link href="#" className="text-current underline">See what’s new</Link>}>
            Dashboards now support live mode.
          </Banner>
          <Banner tone="neutral" rounded>We updated our privacy policy.</Banner>
          <Banner tone="success" rounded>All systems operational.</Banner>
          <Banner tone="warning" rounded title="Maintenance">Sunday 02:00–04:00 UTC.</Banner>
          <Banner tone="danger" rounded title="Outage">Checkout is degraded in eu-west-1.</Banner>
        </div>
      ),
    },
    {
      title: 'Cookie consent',
      Demo: () => (
        <Banner
          tone="neutral"
          rounded
          icon={false}
          action={
            <span className="ms-auto flex gap-2">
              <Button size="sm" variant="ghost">Decline</Button>
              <Button size="sm">Accept</Button>
            </span>
          }
        >
          We use cookies to keep you signed in and to measure usage.
        </Banner>
      ),
    },
    { title: 'Dismissible', Demo: () => <Banner dismissible rounded title="Trial ends in 3 days." action={<Link href="#" className="text-current underline">Upgrade</Link>} /> },
  ],
}
