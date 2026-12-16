import { useState } from 'react'
import { Chip } from '@heroui/react'
import { Bell, Globe, Moon, Person, Shield, TextAlignLeft, Volume } from '@gravity-ui/icons'
import type { CompositeDoc } from '../types'
import { Cell, CellGroup, CellSelect, CellSlider, CellSwitch } from './component'

function Settings() {
  const [theme, setTheme] = useState('system')
  const [dense, setDense] = useState(false)
  const [size, setSize] = useState(1)
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <CellGroup title="Display" description="Applies to this browser only.">
        <CellSelect
          icon={<Moon />}
          label="Theme"
          options={[
            { id: 'system', label: 'System' },
            { id: 'light', label: 'Light' },
            { id: 'dark', label: 'Dark' },
          ]}
          value={theme}
          onChange={setTheme}
        />
        <CellSwitch icon={<TextAlignLeft />} label="Compact tables" description="Smaller rows, more on screen" isSelected={dense} onChange={setDense} />
        <CellSlider label="Text size" minValue={0.8} maxValue={1.5} step={0.1} value={size} onChange={setSize} formatOptions={{ style: 'percent' }} />
      </CellGroup>
      <CellGroup title="Account">
        <Cell icon={<Person />} label="Profile" value="Mai Tran" onPress={() => undefined} />
        <Cell icon={<Shield />} label="Two-factor authentication" onPress={() => undefined}>
          <Chip size="sm" color="success" variant="soft">
            On
          </Chip>
        </Cell>
        <Cell icon={<Globe />} label="Language" value="English" href="#language" />
      </CellGroup>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'cell',
  name: 'Cell',
  group: 'Inputs & feedback',
  description:
    'Settings rows in the iOS style: a label (and a line of help) at the start, the control at the end, rows grouped on one rounded surface with hairlines. Cell opens something else (link or button with a chevron) or shows a value; CellSwitch, CellSelect and CellSlider make the whole row the control.',
  covers: ['HeroUI Pro Cell, Cell Select, Cell Switch, Cell Slider', 'iOS Settings grouped lists', 'AntD Mobile List', 'Tabler settings lists'],
  builtFrom: ['Switch', 'Select', 'ListBox', 'Slider', 'Link', 'Label', 'Description', 'semantic tokens'],
  props: [
    {
      component: 'CellGroup',
      rows: [
        { name: 'title', type: 'ReactNode', description: 'Small heading above the group; names the section for screen readers.' },
        { name: 'description', type: 'ReactNode', description: 'A note under the group.' },
        { name: 'variant', type: "'default' | 'secondary'", default: "'default'", description: 'Raised surface on the page, or a quiet fill inside a card.' },
      ],
    },
    {
      component: 'Cell',
      rows: [
        { name: 'icon / label / description', type: 'ReactNode', description: 'Leading icon tile, the label and one line under it.' },
        { name: 'value', type: 'ReactNode', description: 'Current value at the end, muted.' },
        { name: 'children', type: 'ReactNode', description: 'A badge or control at the end instead of value.' },
        { name: 'href / onPress', type: 'string / () => void', description: 'Makes the row a link or a button, with a chevron.' },
        { name: 'variant / isDisabled', type: '…', description: 'Look when used alone (inside a CellGroup the group draws the surface).' },
      ],
    },
    {
      component: 'CellSwitch',
      rows: [{ name: 'isSelected / defaultSelected / onChange / name', type: 'boolean', description: 'Same as HeroUI Switch; the whole row toggles.' }],
    },
    {
      component: 'CellSelect',
      rows: [
        { name: 'options', type: '{ id, label, description? }[]', description: 'The choices; the picked label shows at the end of the row.' },
        { name: 'value / defaultValue / onChange', type: 'string', description: 'The picked id.' },
        { name: 'placeholder / name', type: 'string', description: 'Text when empty; form field name.' },
      ],
    },
    {
      component: 'CellSlider',
      rows: [
        { name: 'value / defaultValue / onChange / onChangeEnd', type: 'number', description: 'Save in onChangeEnd, not on every step.' },
        { name: 'minValue / maxValue / step', type: 'number', default: '0 / 100 / 1', description: 'Range.' },
        { name: 'formatOptions', type: 'Intl.NumberFormatOptions', description: 'How the value is written at the end of the row.' },
      ],
    },
  ],
  a11y: [
    'Each row is one control with the visible label as its name and the help line as its description; a group is a section named by its title.',
    'CellSelect is a HeroUI Select (listbox popover, type-ahead); CellSlider is a HeroUI Slider (arrow keys, Home/End) with the whole row as its track.',
    'Link and button rows show a chevron that flips in right-to-left languages.',
  ],
  demos: [
    { title: 'Settings screen', description: 'Switch, select, slider and navigation rows in two groups.', Demo: Settings },
    {
      title: 'Single cells, quiet fill',
      Demo: () => (
        <div className="flex w-full max-w-md flex-col gap-3">
          <CellSwitch variant="secondary" icon={<Bell />} label="Email me about incidents" defaultSelected />
          <CellSlider variant="secondary" icon={<Volume />} label="Alert sound" defaultValue={0.6} formatOptions={{ style: 'percent' }} maxValue={1} step={0.05} />
          <Cell variant="secondary" label="Storage used" value="18.4 GB of 50 GB" />
        </div>
      ),
    },
  ],
}
