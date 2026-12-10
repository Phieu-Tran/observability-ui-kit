'use client'

import type { ReactNode } from 'react'
import { Card, Separator, Table } from '@heroui/react'
import { DescriptionList } from '../../composites/description-list/component'
import { StatusDot } from '../../composites/status-dot/component'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface InvoiceLine {
  description: string
  quantity: number
  /** Price per unit. */
  unitPrice: number
}

export interface InvoiceParty {
  name: string
  /** Address lines. */
  lines?: string[]
}

export interface InvoiceProps extends DomProps {
  number: string
  status: 'paid' | 'due' | 'overdue' | 'refunded' | 'draft'
  /** Already formatted dates. */
  issued: string
  due?: string
  from: InvoiceParty
  to: InvoiceParty
  lines: InvoiceLine[]
  /** 0.1 for 10%. */
  taxRate?: number
  taxLabel?: string
  currency?: string
  locale?: string
  /** Thank-you line, payment details, contact. */
  note?: ReactNode
  className?: string
}

const STATUS = { paid: 'success', due: 'pending', overdue: 'error', refunded: 'offline', draft: 'offline' } as const

/** A printable invoice: seller and buyer, dates and status, line items, subtotal, tax and total (Tabler invoice, Tailwind Plus invoice). */
export function Invoice({ number, status, issued, due, from, to, lines, taxRate = 0, taxLabel = 'Tax', currency = 'USD', locale: localeProp, note, className, ...rest }: InvoiceProps) {
  const pageLocale = useKitI18n().locale
  const locale = localeProp ?? pageLocale
  const money = (v: number) => new Intl.NumberFormat(locale, { style: 'currency', currency }).format(v)
  const subtotal = lines.reduce((a, l) => a + l.quantity * l.unitPrice, 0)
  const tax = Math.round(subtotal * taxRate * 100) / 100
  return (
    <article {...rest} aria-label={`Invoice ${number}`} className={['mx-auto w-full max-w-3xl', className].filter(Boolean).join(' ')}>
    <Card>
      <Card.Content className="flex flex-col gap-8 p-6 sm:p-8">
        <div className="flex flex-wrap justify-between gap-6">
          <div className="flex flex-col gap-1">
            <p className="text-lg font-semibold">{from.name}</p>
            {from.lines?.map((l) => (
              <p key={l} className="text-sm text-muted">
                {l}
              </p>
            ))}
          </div>
          <DescriptionList
            columns={1}
            size="sm"
            items={[
              { label: 'Invoice', value: <span className="font-mono">{number}</span> },
              { label: 'Issued', value: issued },
              ...(due ? [{ label: 'Due', value: due }] : []),
              { label: 'Status', value: <StatusDot status={STATUS[status]} label={status} size="sm" variant="badge" /> },
            ]}
          />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold tracking-wide text-muted uppercase">Billed to</span>
          <p className="font-medium">{to.name}</p>
          {to.lines?.map((l) => (
            <p key={l} className="text-sm text-muted">
              {l}
            </p>
          ))}
        </div>
        <Table variant="secondary">
          <Table.ScrollContainer>
            <Table.Content aria-label="Invoice lines">
              <Table.Header>
                <Table.Column isRowHeader>Item</Table.Column>
                {/* Phones show "qty × unit" under the item instead of two more columns, so the amount stays in view. */}
                <Table.Column className="hidden text-end sm:table-cell">Qty</Table.Column>
                <Table.Column className="hidden text-end sm:table-cell">Unit</Table.Column>
                <Table.Column className="text-end">Amount</Table.Column>
              </Table.Header>
              <Table.Body>
                {lines.map((l) => (
                  <Table.Row key={l.description} id={l.description}>
                    <Table.Cell>
                      <span className="flex flex-col">
                        {l.description}
                        <span className="text-xs text-muted tabular-nums sm:hidden">
                          {l.quantity} × {money(l.unitPrice)}
                        </span>
                      </span>
                    </Table.Cell>
                    <Table.Cell className="hidden text-end tabular-nums sm:table-cell">{l.quantity}</Table.Cell>
                    <Table.Cell className="hidden text-end tabular-nums sm:table-cell">{money(l.unitPrice)}</Table.Cell>
                    <Table.Cell className="text-end tabular-nums">{money(l.quantity * l.unitPrice)}</Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Content>
          </Table.ScrollContainer>
        </Table>
        <div className="ms-auto flex w-full max-w-64 flex-col gap-2 text-sm">
          <dl className="flex flex-col gap-2">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="tabular-nums">{money(subtotal)}</dd>
            </div>
            {taxRate > 0 && (
              <div className="flex justify-between">
                <dt className="text-muted">
                  {taxLabel} {Math.round(taxRate * 100)}%
                </dt>
                <dd className="tabular-nums">{money(tax)}</dd>
              </div>
            )}
          </dl>
          <Separator />
          <dl>
            <div className="flex justify-between text-base font-semibold">
              <dt>Total</dt>
              <dd className="tabular-nums">{money(subtotal + tax)}</dd>
            </div>
          </dl>
        </div>
        {note && <p className="text-center text-xs text-muted">{note}</p>}
      </Card.Content>
    </Card>
    </article>
  )
}
