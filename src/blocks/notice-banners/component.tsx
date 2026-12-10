'use client'

import type { ReactNode } from 'react'
import { Button, Card, Link } from '@heroui/react'
import { Banner } from '../../composites/banner/component'
import { Result } from '../../composites/result/component'
import type { DomProps } from '../../composites/_dom/dom'

export interface CookieBannerProps {
  /** Show it until the visitor chooses; keep the choice in your own storage. */
  isOpen: boolean
  onAcceptAll: () => void
  /** Keep only what the site needs to work. As easy to press as "Accept all". */
  onRejectNonEssential: () => void
  /** Opens a page or dialog with per-category choices. */
  onSettings?: () => void
  policyHref?: string
  text?: ReactNode
  /** Fixed to the bottom of the screen (default), or in the flow of the page. */
  position?: 'fixed' | 'inline'
  className?: string
}

/** Cookie consent at the bottom of public pages: what is used and why, with "Reject non-essential" and "Accept all" equally easy (Tailwind Plus banners). */
export function CookieBanner({
  isOpen,
  onAcceptAll,
  onRejectNonEssential,
  onSettings,
  policyHref,
  text = 'We use essential cookies to keep you signed in, and optional ones to understand how the site is used.',
  position = 'fixed',
  className,
}: CookieBannerProps) {
  if (!isOpen) return null
  return (
    <section aria-label="Cookie consent" className={[position === 'fixed' ? 'fixed inset-x-4 bottom-4 z-40 sm:start-auto sm:end-4 sm:max-w-md' : 'w-full max-w-md', className].filter(Boolean).join(' ')}>
      <Card className="shadow-overlay">
        <Card.Content className="flex flex-col gap-3">
          <p className="text-sm">
            {text}{' '}
            {policyHref && (
              <Link href={policyHref} className="text-sm">
                Cookie policy
              </Link>
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onPress={onRejectNonEssential}>
              Reject non-essential
            </Button>
            <Button size="sm" variant="secondary" onPress={onAcceptAll}>
              Accept all
            </Button>
            {onSettings && (
              <Button size="sm" variant="ghost" onPress={onSettings}>
                Settings
              </Button>
            )}
          </div>
        </Card.Content>
      </Card>
    </section>
  )
}

export interface TrialBannerProps extends DomProps {
  /** "ending": a bar at the top of the app. "ended": the page shown instead of the app. */
  state: 'ending' | 'ended'
  /** Days left while ending. */
  daysLeft?: number
  onChoosePlan: () => void
  /** Ended: let people take their data with them. */
  onExport?: () => void
  /** Ending: hide the bar for this session. */
  onDismiss?: () => void
  /** How long data is kept after the trial ends. */
  retention?: string
  /** Extra content under the ended state, e.g. a PricingTable. */
  children?: ReactNode
  className?: string
}

/** The trial's end: a warning bar while days remain, then a full-page state that keeps data and points to plans and export. */
export function TrialBanner({ state, daysLeft = 0, onChoosePlan, onExport, onDismiss, retention = '30 days', children, className, ...rest }: TrialBannerProps) {
  if (state === 'ending')
    return (
      <Banner
        tone={daysLeft <= 3 ? 'warning' : 'accent'}
        rounded
        className={className}
        title={daysLeft === 1 ? 'Your trial ends tomorrow.' : `Your trial ends in ${daysLeft} days.`}
        dismissible={Boolean(onDismiss)}
        onDismiss={onDismiss}
        action={
          <Button size="sm" onPress={onChoosePlan}>
            Choose a plan
          </Button>
        }
      >
        Pick a plan to keep alerts and dashboards running.
      </Banner>
    )
  return (
    <div {...rest} className={['mx-auto flex w-full max-w-3xl flex-col gap-8', className].filter(Boolean).join(' ')}>
      <Result
        status="warning"
        title="Your trial has ended"
        description={`Dashboards and alerts are paused. Your data is kept for ${retention}: choose a plan to pick up where you left off, or export it.`}
        actions={
          <>
            <Button onPress={onChoosePlan}>Choose a plan</Button>
            {onExport && (
              <Button variant="secondary" onPress={onExport}>
                Export data
              </Button>
            )}
          </>
        }
      />
      {children}
    </div>
  )
}
