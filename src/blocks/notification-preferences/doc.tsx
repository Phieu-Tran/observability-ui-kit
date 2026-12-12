import { useState } from 'react'
import type { BlockDoc } from '../types'
import { DEMO_PREF_EVENTS, DEMO_CHANNELS, DEMO_PREFS } from '../_demo/admin'
import { NotificationPreferences } from './component'


function Demo() {
  const [value, setValue] = useState(DEMO_PREFS)
  return <NotificationPreferences events={DEMO_PREF_EVENTS} channels={DEMO_CHANNELS} value={value} onChange={setValue} required={{ login: ['email'] }} />
}

export const doc: BlockDoc = {
  slug: 'notification-preferences',
  name: 'NotificationPreferences',
  group: 'Forms',
  description: 'Which events reach people on which channel: events in categories down the side, channels across with a switch for the whole column, events that must stay on (security email), and channels not set up yet greyed out with the reason.',
  covers: ['GitHub / Linear / Slack notification settings', 'Novu / Knock preference centers'],
  builtFrom: ['Checkbox', 'Switch', 'semantic tokens'],
  props: [
    {
      component: 'NotificationPreferences',
      rows: [
        { name: 'events', type: '{ id, label, description?, category? }[]', description: 'Rows.' },
        { name: 'channels', type: '{ id, label, icon?, unavailable? }[]', description: 'Columns; unavailable greys a column with its reason.' },
        { name: 'value / onChange', type: 'Record<eventId, channelId[]>', description: 'Channels on per event.' },
        { name: 'required', type: 'Record<eventId, channelId[]>', description: 'Always on, cannot be unticked.' },
        { name: 'channelSwitches', type: 'boolean', default: 'true', description: 'A switch over each channel for all its events.' },
      ],
    },
  ],
  a11y: ['Checkboxes are named “Event by Channel”; required ones say “always on”.', 'Channel switches are named “Everything by Channel”.'],
  demos: [
    { title: 'Account notifications', Demo: Demo },
    { title: 'SMS not set up', Demo: () => <NotificationPreferences events={DEMO_PREF_EVENTS.slice(3)} channels={[...DEMO_CHANNELS.slice(0, 2), { id: 'sms', label: 'SMS', unavailable: 'Add a phone number first' }]} value={DEMO_PREFS} onChange={() => {}} channelSwitches={false} /> },
  ],
}
