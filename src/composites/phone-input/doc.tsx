import { useState } from 'react'
import type { CompositeDoc } from '../types'
import { PhoneInput } from './component'

function WithOutput() {
  const [e164, setE164] = useState('')
  return (
    <div className="flex w-full flex-col gap-2">
      <PhoneInput description="We text a code to this number." onChange={(v) => setE164(v.e164)} />
      <p className="text-xs text-muted">E.164: {e164 || '—'}</p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'phone-input',
  name: 'PhoneInput',
  group: 'Inputs & feedback',
  description: 'A phone field with a searchable country / dial-code picker, per-country length validation and E.164 output.',
  covers: ['Tabler phone input', 'AntD Input addonBefore + Select'],
  builtFrom: ['TextField', 'InputGroup', 'Select', 'ListBox', 'Description', 'FieldError'],
  props: [
    {
      component: 'PhoneInput',
      rows: [
        { name: 'value / defaultValue', type: '{ country, number }', default: '{ country: "VN", number: "" }', description: 'Selected country code and local number.' },
        { name: 'onChange', type: '(v & { e164 }) => void', description: 'Adds the number in E.164 form.' },
        { name: 'countries', type: 'Country[]', description: '{ code, name, dial, flag, length? }; 7 included.' },
        { name: 'label / description / isRequired', type: 'string / string / boolean', description: 'Field props.' },
      ],
    },
  ],
  a11y: ['The country picker has its own label (“Country code”); each option shows its ISO code (emoji flags are not used because Windows does not render them).', 'Validation messages come from FieldError and are announced.'],
  demos: [
    { title: 'Default (Vietnam)', Demo: WithOutput },
    { title: 'United States, invalid length', Demo: () => <PhoneInput defaultValue={{ country: 'US', number: '555 01' }} /> },
  ],
}
