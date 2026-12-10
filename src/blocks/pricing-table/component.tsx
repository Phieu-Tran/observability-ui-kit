'use client'

import type { ReactNode } from 'react'
import { Button, Card, Chip, Switch, Table } from '@heroui/react'
import { Check, CircleCheck } from '@gravity-ui/icons'
import { Ribbon } from '../../composites/ribbon/component'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface PricingPlan {
  id: string
  name: string
  description?: string
  /** Price per unit per month when billed monthly; 0 is free. */
  monthly: number
  /** Price per unit per month when billed yearly; defaults to `monthly` less `yearlyDiscount`. */
  yearly?: number
  features: string[]
  /** Gets the ribbon and the outline. One plan at most. */
  popular?: boolean
}

export interface PricingCompareRow {
  feature: string
  /** One value per plan, in plan order: true / false / text. */
  values: (boolean | string)[]
}

export interface PricingTableProps extends DomProps {
  plans: PricingPlan[]
  billing: 'monthly' | 'yearly'
  /** Shows the monthly / yearly switch. */
  onBillingChange?: (billing: 'monthly' | 'yearly') => void
  /** Fraction off for yearly billing when a plan has no `yearly` price. */
  yearlyDiscount?: number
  /** The plan the customer is on: its button says so and is disabled. */
  currentPlanId?: string
  onChoose: (planId: string) => void
  /** Button text; default "Start free" / "Choose Team" / "Current plan". */
  ctaLabel?: (plan: PricingPlan, isCurrent: boolean) => string
  /** After the price: "/ seat / month". */
  unit?: string
  currency?: string
  locale?: string
  /** A feature comparison table under the cards. */
  compare?: PricingCompareRow[]
  /** Heading of the comparison table (an `h2`). */
  compareTitle?: ReactNode
  /** Heading above the cards (an `h2`); the switch sits beside it. */
  heading?: ReactNode
  popularLabel?: string
  className?: string
}

export const planPrice = (p: PricingPlan, billing: 'monthly' | 'yearly', discount = 0.2) => (billing === 'monthly' ? p.monthly : (p.yearly ?? Math.round(p.monthly * (1 - discount))))

/** Plans side by side with a monthly / yearly switch, the popular one ribboned, and an optional comparison table (Tailwind Plus pricing, Tabler pricing cards). */
export function PricingTable({
  plans,
  billing,
  onBillingChange,
  yearlyDiscount = 0.2,
  currentPlanId,
  onChoose,
  ctaLabel,
  unit,
  currency = 'USD',
  locale: localeProp,
  compare,
  compareTitle: compareTitleProp,
  heading,
  popularLabel,
  className,
  ...rest
}: PricingTableProps) {
  const { locale: pageLocale, t } = useKitI18n()
  const compareTitle = compareTitleProp === undefined ? t('pricing.compare') : compareTitleProp
  const cta = ctaLabel ?? ((p: PricingPlan, current: boolean) => (current ? t('pricing.current') : p.monthly === 0 ? t('pricing.startFree') : t('pricing.choose', { name: p.name })))
  const locale = localeProp ?? pageLocale
  const fmt = (v: number) => new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: v % 1 ? 2 : 0 }).format(v)
  const cols = plans.length >= 4 ? 'md:grid-cols-2 xl:grid-cols-4' : plans.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
  return (
    <div {...rest} className={['flex w-full flex-col gap-6', className].filter(Boolean).join(' ')}>
      {(heading || onBillingChange) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {heading && <h2 className="text-lg font-semibold">{heading}</h2>}
          {onBillingChange && (
            <Switch isSelected={billing === 'yearly'} onChange={(on) => onBillingChange(on ? 'yearly' : 'monthly')} className={heading ? undefined : 'mx-auto'}>
              <Switch.Content>
                <Switch.Control>
                  <Switch.Thumb />
                </Switch.Control>
                {t('pricing.billYearly')}
                {yearlyDiscount > 0 && (
                  <Chip size="sm" variant="soft" color="success">
                    {t('pricing.save', { pct: Math.round(yearlyDiscount * 100) })}
                  </Chip>
                )}
              </Switch.Content>
            </Switch>
          )}
        </div>
      )}
      <section aria-label={t('pricing.plans')} className={`grid gap-6 ${cols}`}>
        {plans.map((p) => {
          const price = planPrice(p, billing, yearlyDiscount)
          const current = p.id === currentPlanId
          return (
            <Ribbon key={p.id} text={p.popular ? (popularLabel ?? t('pricing.popular')) : undefined} className="flex">
              <Card className={`flex-1 ${p.popular ? 'ring-2 ring-accent' : ''}`}>
                <Card.Header>
                  <Card.Title>{p.name}</Card.Title>
                  {p.description && <Card.Description>{p.description}</Card.Description>}
                </Card.Header>
                <Card.Content className="flex flex-col gap-4">
                  <p>
                    <span className="text-4xl font-semibold tabular-nums">{fmt(price)}</span>
                    <span className="text-sm text-muted">
                      {' '}
                      {unit ?? t('pricing.unit')}
                      {billing === 'yearly' && p.monthly ? t('pricing.billedYearly') : ''}
                    </span>
                  </p>
                  <ul className="flex flex-col gap-2 text-sm" aria-label={t('pricing.includes', { name: p.name })}>
                    {p.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <Check className="size-4 shrink-0 text-success" aria-hidden />
                        {f}
                      </li>
                    ))}
                  </ul>
                </Card.Content>
                <Card.Footer>
                  <Button fullWidth variant={current ? 'secondary' : p.popular ? 'primary' : 'secondary'} isDisabled={current} onPress={() => onChoose(p.id)}>
                    {cta(p, current)}
                  </Button>
                </Card.Footer>
              </Card>
            </Ribbon>
          )
        })}
      </section>
      {compare && compare.length > 0 && (
        <section aria-label={t('pricing.comparison')} className="mt-6 flex flex-col gap-4">
        {compareTitle && <h2 className="text-2xl font-semibold">{compareTitle}</h2>}
        <Table variant="secondary">
          <Table.ScrollContainer>
            <Table.Content aria-label={t('pricing.comparison')} className="min-w-[640px]">
              <Table.Header>
                <Table.Column isRowHeader>{t('pricing.feature')}</Table.Column>
                {plans.map((p) => (
                  <Table.Column key={p.id} className="text-center">
                    {p.name}
                  </Table.Column>
                ))}
              </Table.Header>
              <Table.Body>
                {compare.map((r) => (
                  <Table.Row key={r.feature} id={r.feature}>
                    <Table.Cell className="text-sm">{r.feature}</Table.Cell>
                    {plans.map((p, i) => {
                      const v = r.values[i]
                      return (
                        <Table.Cell key={p.id} className="text-center text-sm">
                          {v === true ? (
                            <>
                              <CircleCheck className="inline size-4 text-success" aria-hidden />
                              <span className="sr-only">{t('pricing.included')}</span>
                            </>
                          ) : v === false || v === undefined ? (
                            <span className="text-muted">
                              —<span className="sr-only">{t('pricing.notIncluded')}</span>
                            </span>
                          ) : (
                            v
                          )}
                        </Table.Cell>
                      )
                    })}
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Content>
          </Table.ScrollContainer>
        </Table>
        </section>
      )}
    </div>
  )
}
