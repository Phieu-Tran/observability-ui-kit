import { useState } from 'react'
import { Chip } from '@heroui/react'
import { Cloud, Cpu, Database, Rocket, Server, Thunderbolt } from '@gravity-ui/icons'
import type { CompositeDoc } from '../types'
import { CheckboxCardGroup, RadioCardGroup } from './component'

function Plans() {
  const [plan, setPlan] = useState('team')
  return (
    <RadioCardGroup
      label="Plan"
      description="Change or cancel at any time."
      columns={3}
      value={plan}
      onChange={setPlan}
      options={[
        { id: 'free', title: 'Hobby', description: '1 project, 7 days of data', meta: '$0' },
        { id: 'team', title: 'Team', description: '10 projects, 30 days of data', meta: '$29 / month', icon: <Rocket /> },
        { id: 'scale', title: 'Scale', description: 'Unlimited, 13 months of data', meta: '$99 / month', icon: <Thunderbolt /> },
      ]}
    />
  )
}

function Sources() {
  const [picked, setPicked] = useState(['node', 'postgres'])
  return (
    <div className="flex w-full flex-col gap-2">
      <CheckboxCardGroup
        label="What do you want to monitor?"
        layout="tile"
        columns={4}
        value={picked}
        onChange={setPicked}
        isInvalid={picked.length === 0}
        errorMessage="Pick at least one."
        options={[
          { id: 'node', title: 'Linux hosts', description: 'node_exporter', icon: <Server /> },
          { id: 'postgres', title: 'PostgreSQL', description: 'postgres_exporter', icon: <Database /> },
          { id: 'k8s', title: 'Kubernetes', description: 'kube-state-metrics', icon: <Cloud /> },
          { id: 'gpu', title: 'GPUs', description: 'Coming soon', icon: <Cpu />, isDisabled: true },
        ]}
      />
      <span className="text-xs text-muted">Selected: {picked.join(', ') || 'none'}</span>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'choice-cards',
  name: 'RadioCardGroup / CheckboxCardGroup',
  group: 'Inputs & feedback',
  description:
    'Radio and checkbox groups whose options are cards: an icon, a title, a line of help and a price or badge each. For a few choices that need explaining (plan, data region, payment method, data sources to connect). The real HeroUI RadioGroup and CheckboxGroup underneath, so keyboard, validation and form values work as usual.',
  covers: ['HeroUI Pro Radio Button Group and Checkbox Button Group', 'AntD Radio.Button / Checkbox cards', 'Tailwind Plus radio cards', 'Tabler form selectgroup'],
  builtFrom: ['RadioGroup', 'Radio', 'CheckboxGroup', 'Checkbox', 'Label', 'Description', 'FieldError', 'semantic tokens'],
  props: [
    {
      component: 'RadioCardGroup',
      rows: [
        { name: 'options', type: '{ id, title, description?, icon?, meta?, isDisabled? }[]', description: 'The cards.' },
        { name: 'value / defaultValue / onChange', type: 'string', description: 'The picked id.' },
        { name: 'label / description / errorMessage', type: 'ReactNode', description: 'Group label (or aria-label), help and the error shown while isInvalid.' },
        { name: 'columns', type: '1 | 2 | 3 | 4', default: '1', description: 'Cards per row on wide screens; one per row on phones.' },
        { name: 'layout', type: "'row' | 'tile'", default: "'row'", description: 'Icon beside the text, or above it for short choices in a grid.' },
        { name: 'indicator', type: "'control' | 'none'", default: "'control'", description: 'The radio in the corner, or only the outline.' },
        { name: 'isInvalid / isRequired / isDisabled / name', type: '…', description: 'As on HeroUI RadioGroup.' },
      ],
    },
    {
      component: 'CheckboxCardGroup',
      rows: [
        { name: 'value / defaultValue / onChange', type: 'string[]', description: 'The picked ids. Other props as RadioCardGroup; columns defaults to 2.' },
      ],
    },
  ],
  a11y: [
    'Each card is the label of a real radio or checkbox: the title is its name, the description and meta are read with it, arrow keys move within a radio group and Space toggles a checkbox.',
    'The pick shows as an accent outline, a tint and a ticked control, never colour alone; with indicator="none" the outline and tint still change.',
  ],
  demos: [
    { title: 'Plans (radio, 3 columns)', Demo: Plans },
    { title: 'Data sources (checkbox tiles)', description: 'With a disabled option and validation.', Demo: Sources },
    {
      title: 'Without the control',
      Demo: () => (
        <RadioCardGroup
          aria-label="Region"
          columns={2}
          indicator="none"
          defaultValue="sgp"
          options={[
            { id: 'sgp', title: 'Singapore', description: 'ap-southeast-1', meta: <Chip size="sm" variant="soft">Closest</Chip> },
            { id: 'fra', title: 'Frankfurt', description: 'eu-central-1' },
          ]}
        />
      ),
    },
  ],
}
