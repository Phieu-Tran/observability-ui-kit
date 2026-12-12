import { useState } from 'react'
import { Button, Card, Input, Label, Separator, TextField, toast } from '@heroui/react'
import { TrashBin } from '@gravity-ui/icons'
import type { BlockDoc } from '../types'
import { SettingRow, SettingsSection } from './component'

function Notifications() {
  const [digest, setDigest] = useState(true)
  return (
    <Card className="w-full">
      <Card.Content>
        <SettingsSection title="Channels" description="Where Acme reaches you." footer={<Button onPress={() => void toast.success('Saved')}>Save</Button>}>
          <SettingRow label="Email" description="Alerts, mentions and the weekly digest" defaultSelected />
          <SettingRow label="SMS" description="Critical alerts only, while you are on call" defaultSelected />
          <SettingRow label="Slack" description="#incidents and direct messages" />
        </SettingsSection>
        <Separator />
        <SettingsSection title="Weekly digest" description="A summary of incidents, deploys and SLOs.">
          <SettingRow label="Send the digest" description={digest ? 'Every Monday at 08:00' : 'Off'} isSelected={digest} onChange={setDigest} />
        </SettingsSection>
      </Card.Content>
    </Card>
  )
}

export const doc: BlockDoc = {
  slug: 'settings-section',
  name: 'SettingsSection',
  group: 'Forms',
  description: 'One group of settings: what it is and who it affects on the left, the fields on the right, save buttons under them. A danger tone for destructive settings, and SettingRow for labelled on/off switches.',
  covers: ['Tabler settings', 'Tailwind Plus settings screens', 'AntD Form in Card'],
  builtFrom: ['Switch'],
  props: [
    {
      component: 'SettingsSection',
      rows: [
        { name: 'title / description', type: 'string / ReactNode', description: 'The heading is an `h2`; the section is named by it.' },
        { name: 'children', type: 'ReactNode', description: 'Fields and SettingRows.' },
        { name: 'footer', type: 'ReactNode', description: 'Save / reset, aligned to the end.' },
        { name: 'tone', type: '"default" | "danger"', default: '"default"', description: 'Danger zone: red heading and outline.' },
        { name: 'stacked', type: 'boolean', default: 'false', description: 'Heading above the fields, for wide content like permission matrices and logs.' },
      ],
    },
    {
      component: 'SettingRow',
      rows: [
        { name: 'label / description', type: 'string / ReactNode', description: 'What the switch does and its current effect.' },
        { name: 'isSelected / defaultSelected / onChange', type: 'boolean / (on) => void', description: 'Controlled or not.' },
        { name: 'name / isDisabled', type: 'string / boolean', description: 'Form field name; disabled state.' },
      ],
    },
  ],
  a11y: ['Each section is a region named by its heading, so screen-reader users can jump between groups.', 'A SettingRow is one switch: label and description are inside it, so clicking either toggles it.'],
  demos: [
    { title: 'Notification settings', Demo: Notifications },
    {
      title: 'Profile and a danger zone',
      Demo: () => (
        <Card className="w-full">
          <Card.Content>
            <SettingsSection title="Workspace name" description="Shown in the sidebar, emails and the status page." footer={<Button>Rename</Button>}>
              <TextField defaultValue="Acme">
                <Label>Name</Label>
                <Input />
              </TextField>
            </SettingsSection>
            <Separator />
            <SettingsSection tone="danger" title="Delete workspace" description="Removes dashboards, logs, alert rules and members. This cannot be undone.">
              <Button variant="danger" className="self-start">
                <TrashBin />
                Delete workspace
              </Button>
            </SettingsSection>
          </Card.Content>
        </Card>
      ),
    },
  ],
}
