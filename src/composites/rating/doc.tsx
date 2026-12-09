import { useState } from 'react'
import type { CompositeDoc } from '../types'
import { Rating } from './component'

function Controlled() {
  const [v, setV] = useState(3)
  return <Rating label="Your rating" value={v} onChange={setV} showValue />
}

export const doc: CompositeDoc = {
  slug: 'rating',
  name: 'Rating',
  group: 'Inputs & feedback',
  description: 'Star rating as a keyboard-accessible radio group, with hover preview, clear-on-reclick, read-only display and three sizes.',
  covers: ['AntD Rate', 'Tabler star rating'],
  builtFrom: ['Label', '@gravity-ui/icons', 'semantic tokens'],
  props: [
    {
      component: 'Rating',
      rows: [
        { name: 'value / defaultValue / onChange', type: 'number', description: 'Controlled or uncontrolled value (0 = none).' },
        { name: 'max', type: 'number', default: '5', description: 'Number of stars.' },
        { name: 'label', type: 'string', default: '"Rating"', description: 'Visible label and group name.' },
        { name: 'readOnly', type: 'boolean', default: 'false', description: 'Display only, announced as “4 out of 5”.' },
        { name: 'isDisabled', type: 'boolean', default: 'false', description: 'Disable input.' },
        { name: 'size', type: '"sm" | "md" | "lg"', default: '"md"', description: 'Star size.' },
        { name: 'showValue', type: 'boolean', default: 'false', description: 'Numeric value beside the stars.' },
      ],
    },
  ],
  a11y: ['radiogroup with one radio per star; arrow keys change the value; roving tab stop.', 'Read-only mode is a single image with the value in words.'],
  demos: [
    { title: 'Controlled', Demo: Controlled },
    { title: 'Read-only', Demo: () => <Rating readOnly value={4.3} showValue label="Average" /> },
    {
      title: 'Sizes and disabled',
      Demo: () => (
        <div className="flex flex-col gap-3">
          <Rating label="Small" size="sm" defaultValue={2} />
          <Rating label="Large" size="lg" defaultValue={4} />
          <Rating label="Disabled" isDisabled defaultValue={3} />
        </div>
      ),
    },
  ],
}
