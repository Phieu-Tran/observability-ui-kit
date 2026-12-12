import { useState } from 'react'
import { Bell, Envelope, Smartphone, Comment } from '@gravity-ui/icons'
import type { BlockDoc } from '../types'
import { NotificationPreferences, type NotificationChannel, type NotificationEventType } from './component'

export const DEMO_PREF_EVENTS: NotificationEventType[] = [
  { id: 'mention', label: 'Someone mentions you', category: 'Activity' },
  { id: 'assigned', label: 'You are assigned', category: 'Activity' },
  { id: 'comment', label: 'New comment on your work', category: 'Activity' },
  { id: 'alert', label: 'An alert fires', description: 'For services you own', category: 'Operations' },
  { id: 'deploy', label: 'A deploy fails', category: 'Operations' },
  { id: 'login', label: 'New sign-in to your account', category: 'Security' },
]
export const DEMO_CHANNELS: NotificationChannel[] = [
  { id: 'inapp', label: 'In-app', icon: <Bell /> },
  { id: 'email', label: 'Email', icon: <Envelope /> },
  { id: 'push', label: 'Push', icon: <Smartphone /> },
  { id: 'slack', label: 'Slack', icon: <Comment /> },
]
export const DEMO_PREFS: Record<string, string[]> = {
  mention: ['inapp', 'email', 'push'],
  assigned: ['inapp', 'email'],
  comment: ['inapp'],
  alert: ['inapp', 'push', 'slack'],
  deploy: ['inapp', 'slack'],
  login: ['inapp', 'email'],
}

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
