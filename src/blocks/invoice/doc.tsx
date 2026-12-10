import type { BlockDoc } from '../types'
import { Invoice } from './component'

const FROM = { name: 'Acme Console Inc.', lines: ['12 Nguyen Hue, District 1', 'Ho Chi Minh City, Vietnam'] }
const TO = { name: 'Globex Corp.', lines: ['Attn: Accounts payable', '400 Market St, San Francisco'] }

export const doc: BlockDoc = {
  slug: 'invoice',
  name: 'Invoice',
  group: 'Commerce',
  description: 'A printable invoice: seller and buyer, invoice number, dates and status, line items with quantities and unit prices, subtotal, tax and total, and a closing note. Totals are computed from the lines.',
  covers: ['Tabler invoice', 'Tailwind Plus invoice', 'AntD invoice recipe'],
  builtFrom: ['Card', 'Table', 'DescriptionList', 'StatusDot', 'Separator'],
  props: [
    {
      component: 'Invoice',
      rows: [
        { name: 'number / status', type: 'string / "paid" | "due" | "overdue" | "refunded" | "draft"', description: 'Status is a word with a dot, not only a color.' },
        { name: 'issued / due', type: 'string', description: 'Formatted dates.' },
        { name: 'from / to', type: '{ name; lines? }', description: 'Seller and buyer with address lines.' },
        { name: 'lines', type: '{ description; quantity; unitPrice }[]', description: 'Amounts and the subtotal are computed.' },
        { name: 'taxRate / taxLabel', type: 'number / string', default: '0 / "Tax"', description: '0.1 for 10%; the tax row hides at 0.' },
        { name: 'currency / locale / note', type: 'string / string / ReactNode', default: '"USD" / page locale', description: 'Money formatting (locale from KitI18nProvider, else the browser); closing line.' },
      ],
    },
  ],
  a11y: ['The invoice is a named article; totals are a description list so each amount is read with its label.'],
  demos: [
    {
      title: 'Paid invoice with VAT',
      Demo: () => (
        <Invoice
          number="INV-2026-012"
          status="paid"
          issued="Dec 9, 2026"
          due="Jan 8, 2027"
          from={FROM}
          to={TO}
          taxRate={0.1}
          taxLabel="VAT"
          lines={[
            { description: 'Team plan (48 seats)', quantity: 48, unitPrice: 39.2 },
            { description: 'Log ingestion over quota (GB)', quantity: 120, unitPrice: 2.5 },
            { description: 'Extra status pages', quantity: 2, unitPrice: 49 },
          ]}
          note="Thank you for your business. Questions: billing@acme.io"
        />
      ),
    },
    {
      title: 'Overdue, no tax, euros',
      Demo: () => <Invoice number="INV-2026-031" status="overdue" issued="1 Nov 2026" due="1 Dec 2026" from={FROM} to={{ name: 'Initech GmbH' }} currency="EUR" locale="de-DE" lines={[{ description: 'Business plan (12 seats)', quantity: 12, unitPrice: 159 }]} />,
    },
  ],
}
