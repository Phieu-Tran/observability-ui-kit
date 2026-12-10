'use client'

import type { ReactNode } from 'react'
import { Button, Card, Chip, Label, Meter } from '@heroui/react'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface UsageMeter {
  id: string
  label: string
  value: number
  max: number
  /** Appended to the numbers: "GB". */
  unit?: string
}

export interface PlanUsageProps extends DomProps {
  plan: {
    name: string
    /** Already formatted: "$39 / seat / month". */
    price?: string
    status?: 'active' | 'trial' | 'past due' | 'cancelled'
  }
  /** Next charge, formatted: "$4,820.00 on Jan 1, 2027". */
  nextInvoice?: ReactNode
  usage: UsageMeter[]
  /** Fraction of a limit at which a meter turns to a warning. */
  warnAt?: number
  onUpgrade?: () => void
  onManage?: () => void
  upgradeLabel?: string
  className?: string
}

const STATUS_TONE = { active: 'success', trial: 'accent', 'past due': 'danger', cancelled: 'default' } as const

/** The current plan with its next invoice, and usage against each limit, warning near the limit (Tailwind Plus billing, Stripe-style usage). */
export function PlanUsage({ plan, nextInvoice, usage, warnAt = 0.8, onUpgrade, onManage, upgradeLabel, className, ...rest }: PlanUsageProps) {
  const { number, t } = useKitI18n()
  const near = usage.filter((u) => u.value / u.max >= warnAt)
  return (
    <Card {...rest} className={['w-full', className].filter(Boolean).join(' ')}>
      <Card.Content className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted">{t('plan.current')}</span>
            {plan.status && (
              <Chip size="sm" variant="soft" color={STATUS_TONE[plan.status]}>
                {plan.status}
              </Chip>
            )}
          </div>
          <p className="text-2xl font-semibold">{plan.name}</p>
          {plan.price && <p className="text-sm text-muted">{plan.price}</p>}
          {nextInvoice && (
            <p className="text-sm">
              <span className="text-muted">{t('plan.nextInvoice')}</span>
              {nextInvoice}
            </p>
          )}
          {(onUpgrade || onManage) && (
            <div className="mt-1 flex flex-wrap gap-2">
              {onUpgrade && (
                <Button size="sm" onPress={onUpgrade}>
                  {upgradeLabel ?? t('plan.upgrade')}
                </Button>
              )}
              {onManage && (
                <Button size="sm" variant="secondary" onPress={onManage}>
                  {t('plan.manage')}
                </Button>
              )}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {usage.map((u) => {
              const warn = u.value / u.max >= warnAt
              const unit = u.unit ? ` ${u.unit}` : ''
              return (
                <Meter key={u.id} value={u.value} maxValue={u.max} color={u.value >= u.max ? 'danger' : warn ? 'warning' : 'accent'} valueLabel={t('plan.of', { value: `${number(u.value)}${unit}`, max: `${number(u.max)}${unit}` })}>
                  <Label>{u.label}</Label>
                  <Meter.Output />
                  <Meter.Track>
                    <Meter.Fill />
                  </Meter.Track>
                </Meter>
              )
            })}
          </div>
          {near.length > 0 && (
            <p className="text-xs text-warning" role="status">
              Near the limit: {near.map((u) => u.label).join(', ')}.
            </p>
          )}
        </div>
      </Card.Content>
    </Card>
  )
}
