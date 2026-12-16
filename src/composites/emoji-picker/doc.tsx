import { useState } from 'react'
import { TextArea } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { EmojiButton, EmojiPicker, ReactionBar } from './component'

function Inline() {
  const [last, setLast] = useState<string | null>(null)
  return (
    <div className="flex flex-col gap-2">
      <div className="w-fit rounded-2xl border border-separator bg-overlay shadow-overlay">
        <EmojiPicker onSelect={(e) => setLast(e)} recentKey="kit-emoji-demo" />
      </div>
      <span className="text-sm text-muted">Picked: {last ?? 'nothing yet'}</span>
    </div>
  )
}

function Composer() {
  const [text, setText] = useState('Deploy finished ')
  return (
    <div className="flex w-full max-w-md items-end gap-2">
      <TextArea aria-label="Message" value={text} onChange={(e) => setText(e.target.value)} rows={2} className="flex-1" />
      <EmojiButton onSelect={(e) => setText((t) => `${t}${e}`)} placement="top end" />
    </div>
  )
}

function Reactions() {
  const [list, setList] = useState([
    { emoji: '👍', count: 4, mine: true, who: 'Linh, Duc, Hoa and you' },
    { emoji: '🎉', count: 2, who: 'Linh and Minh' },
    { emoji: '👀', count: 1, who: 'Duc' },
  ])
  const react = (emoji: string) =>
    setList((l) => {
      const hit = l.find((r) => r.emoji === emoji)
      if (!hit) return [...l, { emoji, count: 1, mine: true, who: 'you' }]
      return l
        .map((r) => (r.emoji === emoji ? { ...r, mine: !r.mine, count: r.count + (r.mine ? -1 : 1) } : r))
        .filter((r) => r.count > 0)
    })
  return <ReactionBar reactions={list} onReact={react} />
}

export const doc: CompositeDoc = {
  slug: 'emoji-picker',
  name: 'EmojiPicker / ReactionButton',
  group: 'Inputs & feedback',
  description:
    'Pick an emoji: search by name or keyword, jump to a group, recent picks first, skin tones and a preview. EmojiButton opens it from a composer; ReactionButton and ReactionBar show reactions with counts that roll when they change. About 1,850 emoji (Unicode 14), no network, font or package needed.',
  covers: ['HeroUI Pro Emoji Picker and Emoji Reaction Button', 'Slack and GitHub reactions', 'emoji-mart'],
  builtFrom: ['SearchField', 'Popover', 'Dropdown', 'ToggleButton', 'Button', 'NumberValue', 'emojibase data (MIT)'],
  props: [
    {
      component: 'EmojiPicker',
      rows: [
        { name: 'onSelect', type: '(emoji, item) => void', description: 'The emoji in the chosen skin tone, and its entry (name, keywords).' },
        { name: 'groups / groupLabels', type: 'EmojiGroup[] / Record<string, string>', description: 'Your own set or another language; default the built-in set.' },
        { name: 'recentKey / maxRecent', type: 'string | false / number', default: "'kit-emoji-recent' / 24", description: 'Recent picks kept in localStorage; false keeps none.' },
        { name: 'skinTone / defaultSkinTone / onSkinToneChange', type: '0–5', default: '0', description: 'Skin tone for emoji that take one.' },
        { name: 'columns', type: 'number', default: '8', description: 'Emoji per row.' },
        { name: 'autoFocus', type: 'boolean', description: 'Focus search on open (EmojiButton does it).' },
      ],
    },
    {
      component: 'EmojiButton',
      rows: [
        { name: 'onSelect + picker props', type: '…', description: 'Opens the picker in a popover; closes after a pick unless keepOpen.' },
        { name: 'size / variant / placement / isDisabled / aria-label', type: '…', default: "'sm' / 'ghost' / 'top start'", description: 'The button.' },
      ],
    },
    {
      component: 'ReactionButton',
      rows: [
        { name: 'emoji / count', type: 'string / number', description: 'The reaction and how many people used it (the user included).' },
        { name: 'isSelected / defaultSelected / onChange', type: 'boolean', description: 'Whether the user reacted.' },
        { name: 'who', type: 'string', description: 'Who reacted, as a tooltip.' },
        { name: 'isReadOnly / isDisabled / size', type: '…', description: 'Read-only shows the count but does nothing.' },
      ],
    },
    {
      component: 'ReactionBar',
      rows: [
        { name: 'reactions', type: '{ emoji, count, mine?, who? }[]', description: 'The reactions under a message.' },
        { name: 'onReact', type: '(emoji) => void', description: 'Toggle, or add from the + picker. Leave out for read-only.' },
        { name: 'picker', type: 'boolean', default: 'true with onReact', description: 'Show the + button.' },
      ],
    },
  ],
  a11y: [
    'The grid is one tab stop: arrow keys move (mirrored in right-to-left), Home / End jump, Enter picks; each emoji is named by its CLDR name ("thumbs up").',
    'Group tabs are toggle buttons that scroll to their group; search results are a named section and "No emoji matches" is shown in words.',
    'A reaction is a toggle button named "👍 4, including you", so the count and your own reaction are heard, not only seen.',
  ],
  demos: [
    { title: 'Picker', description: 'Search "fire", "party" or "ok"; pick a skin tone at the bottom.', Demo: Inline },
    { title: 'Emoji button in a composer', Demo: Composer },
    { title: 'Reactions', description: 'Press to toggle yours; + adds another.', Demo: Reactions },
  ],
}
