import type { CompositeDoc } from '../types'
import { PasswordStrength } from './component'

export const doc: CompositeDoc = {
  slug: 'password-strength',
  name: 'PasswordStrength',
  group: 'Inputs & feedback',
  description: 'Password field with show/hide toggle, a five-level strength meter and a checklist of rules that update as the user types.',
  covers: ['Tabler password strength', 'AntD Input.Password'],
  builtFrom: ['TextField', 'InputGroup', 'Button', 'Meter', 'Description', 'FieldError'],
  props: [
    {
      component: 'PasswordStrength',
      rows: [
        { name: 'value / defaultValue / onChange', type: 'string', description: 'Controlled or uncontrolled.' },
        { name: 'rules', type: '{ id, label, test }[]', default: '4 rules', description: 'Length 12, mixed case, number, symbol.' },
        { name: 'label / name / isRequired', type: 'string / string / boolean', description: 'Field props.' },
      ],
    },
  ],
  a11y: ['Rule state is spoken (“met / not met”), not only colored.', 'The meter has its own label and value text.', 'Show/hide is a labelled button that keeps focus in place.'],
  demos: [
    { title: 'Empty', Demo: () => <PasswordStrength /> },
    { title: 'Prefilled (fair)', Demo: () => <PasswordStrength defaultValue="heroUI2026" /> },
    { title: 'Strong', Demo: () => <PasswordStrength defaultValue="Correct-Horse-9-Staple" /> },
  ],
}
