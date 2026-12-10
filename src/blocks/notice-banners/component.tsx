'use client'

import type { ReactNode } from 'react'
import { Button, Card, Link } from '@heroui/react'
import { Banner } from '../../composites/banner/component'
import { Result } from '../../composites/result/component'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface CookieBannerProps extends DomProps {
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
  text,
  position = 'fixed',
  className,
  ...rest
}: CookieBannerProps) {
  const { t } = useKitI18n()
  if (!isOpen) return null
  return (
    <section aria-label={t('cookie.label')} {...rest} className={[position === 'fixed' ? 'fixed inset-x-4 bottom-4 z-40 sm:start-auto sm:end-4 sm:max-w-md' : 'w-full max-w-md', className].filter(Boolean).join(' ')}>
      <Card className="shadow-overlay">
        <Card.Content className="flex flex-col gap-3">
          <p className="text-sm">
            {text ?? t('cookie.text')}{' '}
            {policyHref && (
              <Link href={policyHref} className="text-sm">
                {t('cookie.policy')}
              </Link>
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onPress={onRejectNonEssential}>
              {t('cookie.reject')}
            </Button>
            <Button size="sm" variant="secondary" onPress={onAcceptAll}>
              {t('cookie.accept')}
            </Button>
            {onSettings && (
              <Button size="sm" variant="ghost" onPress={onSettings}>
                {t('cookie.settings')}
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
export function TrialBanner({ state, daysLeft = 0, onChoosePlan, onExport, onDismiss, retention, children, className, ...rest }: TrialBannerProps) {
  const { t } = useKitI18n()
  if (state === 'ending')
    return (
      <Banner
        tone={daysLeft <= 3 ? 'warning' : 'accent'}
        rounded
        className={className}
        title={daysLeft === 1 ? t('trial.tomorrow') : t('trial.inDays', { days: daysLeft })}
        dismissible={Boolean(onDismiss)}
        onDismiss={onDismiss}
        action={
          <Button size="sm" onPress={onChoosePlan}>
            {t('trial.choosePlan')}
          </Button>
        }
      >
        {t('trial.keepRunning')}
      </Banner>
    )
  return (
    <div {...rest} className={['mx-auto flex w-full max-w-3xl flex-col gap-8', className].filter(Boolean).join(' ')}>
      <Result
        status="warning"
        title={t('trial.ended')}
        description={t('trial.endedText', { retention: retention ?? t('trial.retention') })}
        actions={
          <>
            <Button onPress={onChoosePlan}>{t('trial.choosePlan')}</Button>
            {onExport && (
              <Button variant="secondary" onPress={onExport}>
                {t('trial.export')}
              </Button>
            )}
          </>
        }
      />
      {children}
    </div>
  )
}
