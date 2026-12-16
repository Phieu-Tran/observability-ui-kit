import { useState } from 'react'
import { toast } from '@heroui/react'
import { CreditCard, FileText } from '@gravity-ui/icons'
import type { BlockDoc } from '../types'
import { CartSummary, PaymentMethod, type CartLine } from './component'

function Checkout() {
  const [discount, setDiscount] = useState<CartLine[]>([])
  const [pay, setPay] = useState('visa')
  const subtotal = 39 * 12 * 12
  const tax = Math.round((subtotal + discount.reduce((a, d) => a + d.amount, 0)) * 0.1 * 100) / 100
  return (
    <div className="grid w-full gap-6 md:grid-cols-2">
      <PaymentMethod
        value={pay}
        onChange={setPay}
        onAdd={() => void toast('Opens the payment provider’s form')}
        options={[
          { id: 'visa', label: 'Visa •• 4242', description: 'Expires 08/28', icon: <CreditCard /> },
          { id: 'mc', label: 'Mastercard •• 5100', description: 'Expires 02/27', icon: <CreditCard /> },
          { id: 'invoice', label: 'Pay by invoice', description: 'Net 30 by bank transfer · for 10 seats or more', icon: <FileText /> },
        ]}
        note="Card numbers are never typed into this page: new cards go through the payment provider’s own form."
      />
      <CartSummary
        lines={[{ id: 'team', label: 'Team plan', detail: '$39 × 12 seats × 12 months', amount: subtotal }]}
        discounts={discount}
        tax={{ label: 'Tax (10%)', amount: tax }}
        totalLabel="Due today"
        onApplyPromo={(code) => {
          if (code.toUpperCase() !== 'LAUNCH20') return 'That code is not valid. Try LAUNCH20.'
          setDiscount([{ id: 'launch', label: 'LAUNCH20 (−20%)', amount: -subtotal * 0.2 }])
          return undefined
        }}
        note="Renews on Dec 10, 2027. Cancel any time; unused months are credited."
      />
    </div>
  )
}

export const doc: BlockDoc = {
  slug: 'cart-summary',
  name: 'CartSummary / PaymentMethod',
  group: 'Commerce',
  description: 'The two halves of a checkout: an order summary with lines, discounts, tax, total and a promo code field, and a payment method picker of saved cards, invoice and other methods. New cards are added through the payment provider’s own form, never typed here.',
  covers: ['Tailwind Plus checkout and order summaries', 'Tabler cart', 'Stripe-style saved payment methods'],
  builtFrom: ['RadioCardGroup', 'TextField', 'Form', 'Button', 'Separator'],
  props: [
    {
      component: 'CartSummary',
      rows: [
        { name: 'lines / discounts', type: '{ id; label; detail?; amount }[]', description: 'Discounts are negative amounts.' },
        { name: 'tax / totalLabel', type: '{ label; amount } / string', default: 'totalLabel: "Total"', description: 'The total is computed.' },
        { name: 'onApplyPromo', type: '(code) => string | undefined', description: 'Shows the promo field; return an error message to reject.' },
        { name: 'note / heading / currency / locale', type: 'ReactNode / string', default: 'heading: "Order summary"', description: 'Renewal or refund line; formatting.' },
      ],
    },
    {
      component: 'PaymentMethod',
      rows: [
        { name: 'options', type: '{ id; label; description?; icon?; isDisabled? }[]', description: 'Saved methods only: masked card, invoice, wallet.' },
        { name: 'value / onChange', type: 'string / (id) => void', description: 'Selected method.' },
        { name: 'onAdd', type: '() => void', description: 'Open the payment provider’s hosted form.' },
        { name: 'note', type: 'ReactNode', description: 'Line under the options.' },
      ],
    },
  ],
  a11y: ['The summary is a named aside with a description list; the total is announced politely when a promo changes it.', 'Payment options are a radio group; disabled options keep their explanation readable.'],
  demos: [
    { title: 'Checkout: payment and summary', description: 'Try the promo code LAUNCH20.', Demo: Checkout },
    {
      title: 'Cart without promo',
      Demo: () => (
        <CartSummary
          heading="Your cart"
          lines={[
            { id: 'a', label: 'Status page add-on', detail: '2 × $49', amount: 98 },
            { id: 'b', label: 'Extra log retention', detail: '100 GB × $2.50', amount: 250 },
          ]}
          tax={{ label: 'VAT 10%', amount: 34.8 }}
        />
      ),
    },
  ],
}
