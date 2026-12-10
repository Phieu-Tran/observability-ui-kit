'use client'

import { useState, type ReactNode } from 'react'
import { Button, Description, FieldError, Form, Input, Label, Radio, RadioGroup, Separator, TextField } from '@heroui/react'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface CartLine {
  id: string
  label: string
  /** "$39 × 12 seats × 12 months". */
  detail?: string
  amount: number
}

export interface CartSummaryProps extends DomProps {
  lines: CartLine[]
  /** Negative amounts, shown in the success color. */
  discounts?: CartLine[]
  tax?: { label: string; amount: number }
  /** "Due today", "Total per year". */
  totalLabel?: string
  /** Shows a promo code field; return an error message to reject the code. */
  onApplyPromo?: (code: string) => string | undefined
  /** A line under the total: renewal date, refund policy. */
  note?: ReactNode
  heading?: string
  currency?: string
  locale?: string
  className?: string
}

/** The order summary of a cart or checkout: lines, discounts, tax, total, and a promo code field (Tailwind Plus order summaries). */
export function CartSummary({ lines, discounts = [], tax, totalLabel: totalProp, onApplyPromo, note, heading: headingProp, currency = 'USD', locale: localeProp, className, ...rest }: CartSummaryProps) {
  const { locale: pageLocale, t } = useKitI18n()
  const heading = headingProp ?? t('cart.heading')
  const totalLabel = totalProp ?? t('cart.total')
  const locale = localeProp ?? pageLocale
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | undefined>()
  const money = (v: number) => new Intl.NumberFormat(locale, { style: 'currency', currency }).format(v)
  const total = [...lines, ...discounts].reduce((a, l) => a + l.amount, 0) + (tax?.amount ?? 0)
  return (
    <aside {...rest} aria-label={heading} className={['flex w-full flex-col gap-3 rounded-2xl bg-surface-secondary p-4 text-sm', className].filter(Boolean).join(' ')}>
      <h2 className="font-medium">{heading}</h2>
      <dl className="flex flex-col gap-2">
        {lines.map((l) => (
          <div key={l.id} className="flex justify-between gap-3">
            <dt className="flex flex-col">
              <span>{l.label}</span>
              {l.detail && <span className="text-xs text-muted">{l.detail}</span>}
            </dt>
            <dd className="tabular-nums">{money(l.amount)}</dd>
          </div>
        ))}
        {discounts.map((l) => (
          <div key={l.id} className="flex justify-between gap-3 text-success">
            <dt>{l.label}</dt>
            <dd className="tabular-nums">{money(l.amount)}</dd>
          </div>
        ))}
        {tax && (
          <div className="flex justify-between gap-3 text-muted">
            <dt>{tax.label}</dt>
            <dd className="tabular-nums">{money(tax.amount)}</dd>
          </div>
        )}
      </dl>
      {onApplyPromo && (
        <Form
          className="flex items-start gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (!code.trim()) return
            const err = onApplyPromo(code.trim())
            setError(err)
            if (!err) setCode('')
          }}
        >
          <TextField value={code} onChange={(v) => { setCode(v); setError(undefined) }} isInvalid={Boolean(error)} className="min-w-0 flex-1">
            <Label className="sr-only">{t('cart.promo')}</Label>
            <Input placeholder={t('cart.promo')} />
            <FieldError>{error}</FieldError>
          </TextField>
          <Button type="submit" variant="secondary" isDisabled={!code.trim()}>
            {t('cart.apply')}
          </Button>
        </Form>
      )}
      <Separator />
      <div className="flex justify-between font-semibold">
        <span>{totalLabel}</span>
        <span className="tabular-nums" aria-live="polite">
          {money(total)}
        </span>
      </div>
      {note && <p className="text-xs text-muted">{note}</p>}
    </aside>
  )
}

export interface PaymentOption {
  id: string
  label: string
  description?: string
  icon?: ReactNode
  isDisabled?: boolean
}

export interface PaymentMethodProps extends DomProps {
  options: PaymentOption[]
  value: string
  onChange: (id: string) => void
  /** Shows "Add a payment method", which should open the payment provider's own form. */
  onAdd?: () => void
  'aria-label'?: string
  /** Text under the options, e.g. why card numbers are not asked for here. */
  note?: ReactNode
  className?: string
}

/** Pick a saved card, invoice or another method as cards with a radio; new cards are added through the provider's own form, never typed here. */
export function PaymentMethod({ options, value, onChange, onAdd, 'aria-label': ariaLabel, note, className, ...rest }: PaymentMethodProps) {
  const { t } = useKitI18n()
  return (
    <div {...rest} className={['flex w-full flex-col gap-3', className].filter(Boolean).join(' ')}>
      <RadioGroup value={value} onChange={onChange} aria-label={ariaLabel ?? t('cart.payment')}>
        {options.map((o) => (
          <Radio key={o.id} value={o.id} isDisabled={o.isDisabled} className="rounded-2xl border border-separator p-3 data-[selected=true]:border-accent">
            <Radio.Content>
              <Radio.Control>
                <Radio.Indicator />
              </Radio.Control>
              <span className="flex items-center gap-2">
                {o.icon && (
                  <span className="text-muted [&>svg]:size-4" aria-hidden>
                    {o.icon}
                  </span>
                )}
                {o.label}
              </span>
            </Radio.Content>
            {o.description && <Description>{o.description}</Description>}
          </Radio>
        ))}
      </RadioGroup>
      {onAdd && (
        <Button size="sm" variant="secondary" className="self-start" onPress={onAdd}>
          {t('cart.addPayment')}
        </Button>
      )}
      {note && <p className="text-xs text-muted">{note}</p>}
    </div>
  )
}
