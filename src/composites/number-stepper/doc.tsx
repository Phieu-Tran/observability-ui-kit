import { useState } from 'react'
import type { CompositeDoc } from '../types'
import { NumberStepper } from './component'

function Seats() {
  const [seats, setSeats] = useState(5)
  return (
    <div className="flex flex-col gap-2">
      <NumberStepper label="Seats" unit="people" minValue={1} maxValue={50} value={seats} onChange={setSeats} description="$12 per seat each month." />
      <span className="text-sm text-muted">
        Total: <span className="font-medium text-foreground tabular-nums">${seats * 12}</span> / month
      </span>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'number-stepper',
  name: 'NumberStepper',
  group: 'Inputs & feedback',
  description:
    'A count changed with large − and + buttons, the number rolling to its new value: seats, replicas, quantities in a cart. Press the number to type one. A HeroUI NumberField underneath, so the limits, steps, formatting and keyboard work as there.',
  covers: ['HeroUI Pro Number Stepper', 'AntD InputNumber (controls)', 'Shop quantity steppers'],
  builtFrom: ['NumberField', 'Label', 'Description', 'FieldError', 'NumberValue', 'tailwind-variants'],
  props: [
    {
      component: 'NumberStepper',
      rows: [
        { name: 'value / defaultValue / onChange', type: 'number', description: 'The count.' },
        { name: 'minValue / maxValue / step', type: 'number', default: '– / – / 1', description: 'Limits disable the button that would pass them.' },
        { name: 'formatOptions', type: 'Intl.NumberFormatOptions', description: 'Currency, unit, percent.' },
        { name: 'label / aria-label / description / errorMessage', type: 'ReactNode', description: 'As on NumberField.' },
        { name: 'unit', type: 'ReactNode', description: 'A word after the field: "seats", "replicas".' },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Button and text size.' },
        { name: 'isDisabled / isReadOnly / isInvalid / name', type: '…', description: 'As on NumberField.' },
      ],
    },
  ],
  a11y: [
    'The input is a real spin button: arrow keys and Page Up / Down step, Home / End jump to the limits, and screen readers hear the formatted value.',
    'The rolling number is decorative; the input on top of it is what assistive tech and typing use.',
    'The − and + buttons are named by React Aria ("Decrease", "Increase") in the page language and disable at the limits.',
  ],
  demos: [
    { title: 'Seats in a checkout', Demo: Seats },
    {
      title: 'Sizes and formats',
      Demo: () => (
        <div className="flex flex-wrap items-end gap-6">
          <NumberStepper aria-label="Replicas" size="sm" defaultValue={3} minValue={0} maxValue={20} unit="replicas" />
          <NumberStepper aria-label="Budget" defaultValue={250} step={50} minValue={0} formatOptions={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }} />
          <NumberStepper aria-label="Sample rate" size="lg" defaultValue={0.25} step={0.05} minValue={0} maxValue={1} formatOptions={{ style: 'percent' }} />
        </div>
      ),
    },
  ],
}
