import { useState } from 'react'
import { Avatar, Button } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { PEOPLE } from '../_demo/pickers'
import { Mentions, renderMentions } from './component'

const people = PEOPLE.map((p) => ({
  ...p,
  avatar: (
    <Avatar size="sm" aria-hidden>
      <Avatar.Fallback>{p.label.split(' ').map((w) => w[0]).join('')}</Avatar.Fallback>
    </Avatar>
  ),
}))

function Comment() {
  const [text, setText] = useState('Thanks @Linh Bui, can ')
  const [ids, setIds] = useState<string[]>(['linh'])
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Mentions label="Comment" options={people} value={text} onChange={setText} onMentionsChange={setIds} placeholder="Type @ to mention someone" description="↑/↓ to choose, Enter or Tab to insert, Esc to close." />
      <div className="rounded-2xl border border-separator p-3 text-sm">{renderMentions(text, PEOPLE)}</div>
      <p className="text-sm text-muted">Notifies: {ids.join(', ') || 'nobody'}</p>
    </div>
  )
}

function Composer() {
  const [draft, setDraft] = useState('')
  const [sent, setSent] = useState<string[]>(['@Duc Do the new empty states are live.'])
  const send = () => {
    if (!draft.trim()) return
    setSent((l) => [...l, draft.trim()])
    setDraft('')
  }
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <ul className="flex flex-col gap-2" aria-label="Sent messages">
        {sent.map((m, i) => (
          <li key={i} className="self-end rounded-2xl rounded-ee-sm bg-surface-secondary px-3 py-2 text-sm">
            {renderMentions(m, PEOPLE)}
          </li>
        ))}
      </ul>
      <div className="flex items-end gap-2">
        <Mentions
          aria-label="Message"
          options={people}
          value={draft}
          onChange={setDraft}
          rows={1}
          placement="top"
          placeholder="Message… (@ to mention, Enter to send)"
          className="flex-1"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              send()
            }
          }}
        />
        <Button onPress={send} isDisabled={!draft.trim()}>
          Send
        </Button>
      </div>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'mentions',
  name: 'Mentions',
  group: 'Inputs & feedback',
  description: 'A text area that suggests people after "@" and inserts their name. It reports who was mentioned and can highlight mentions in sent text.',
  covers: ['AntD Mentions', 'Tabler chat composer'],
  builtFrom: ['TextField', 'TextArea', 'Label', 'Description', 'Avatar', 'overlay tokens'],
  props: [
    {
      component: 'Mentions',
      rows: [
        { name: 'options', type: 'MentionOption[]', description: '{ id, label, description?, avatar? }' },
        { name: 'value / defaultValue / onChange', type: 'string', description: 'The text.' },
        { name: 'onMentionsChange', type: '(ids: string[]) => void', description: 'Who is mentioned, in order.' },
        { name: 'trigger', type: 'string', default: '"@"', description: 'Character that opens suggestions.' },
        { name: 'placement', type: '"top" | "bottom"', default: '"bottom"', description: 'Use "top" for a composer at the bottom of the screen.' },
        { name: 'onKeyDown', type: '(e) => void', description: 'Keys the suggestions do not use, e.g. Enter to send.' },
        { name: 'rows / label / aria-label / placeholder / description / isDisabled', type: '…', description: 'As on HeroUI TextArea.' },
      ],
    },
    {
      component: 'renderMentions / findMentions',
      rows: [
        { name: 'renderMentions(text, options)', type: 'ReactNode', description: 'Text with mentions as highlighted spans.' },
        { name: 'findMentions(text, options)', type: 'string[]', description: 'Ids mentioned in text.' },
      ],
    },
  ],
  a11y: ['Focus stays in the text area: aria-activedescendant points at the active suggestion, aria-autocomplete="list".', 'A polite live region announces how many suggestions are shown.'],
  demos: [
    { title: 'Comment with mentions', Demo: Comment },
    { title: 'Chat composer (suggestions above, Enter sends)', Demo: Composer },
  ],
}
