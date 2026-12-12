import { useState } from 'react'
import { Button } from '@heroui/react'
import { Paperclip, PaperPlane } from '@gravity-ui/icons'
import { renderMentions } from '../../composites/mentions/component'
import type { BlockDoc } from '../types'
import { CommentBox } from './component'

const PEOPLE = [
  { id: 'mt', label: 'Mai Tran', description: 'SRE lead' },
  { id: 'dn', label: 'Duc Nguyen', description: 'Payments' },
  { id: 'lp', label: 'Linh Pham', description: 'On call' },
]

function Thread() {
  const [notes, setNotes] = useState<{ id: number; text: string; who: string[] }[]>([{ id: 1, text: 'Rolled back the cache change. @Duc Nguyen can you watch p95?', who: ['dn'] }])
  return (
    <div className="flex w-full flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {notes.map((n) => (
          <li key={n.id} className="rounded-xl bg-surface-secondary px-3 py-2 text-sm">
            {renderMentions(n.text, PEOPLE)}
            {n.who.length > 0 && <span className="block text-xs text-muted">Notified: {n.who.map((id) => PEOPLE.find((p) => p.id === id)?.label).join(', ')}</span>}
          </li>
        ))}
      </ul>
      <CommentBox
        aria-label="Add an update"
        mentionOptions={PEOPLE}
        author={{ name: 'Mai Tran', initials: 'MT' }}
        placeholder="Post an update…"
        hint="@mention people to loop them in · Ctrl+Enter posts"
        submitLabel="Post"
        onSubmit={(text, who) => setNotes((l) => [...l, { id: l.length + 1, text, who }])}
      />
    </div>
  )
}

export const doc: BlockDoc = {
  slug: 'comment-box',
  name: 'CommentBox',
  group: 'Forms',
  description: 'Write a comment, incident update or chat message: author avatar, @mentions with suggestions, optional tools (attach), and a send button that stays disabled until there is text. Ctrl/⌘+Enter sends, or Enter in chat mode.',
  covers: ['GitHub / Linear comment box', 'Tabler chat composer', 'AntD Comment editor'],
  builtFrom: ['Mentions', 'Form', 'Avatar', 'Button'],
  props: [
    {
      component: 'CommentBox',
      rows: [
        { name: 'aria-label / placeholder', type: 'string', description: 'Name the field after what is written: "Add an update", "Message Duc". Keep the placeholder short enough for a phone.' },
        { name: 'hint', type: 'ReactNode', description: 'Keyboard help under the box from sm up: "@ to mention · Ctrl+Enter posts".' },
        { name: 'onSubmit', type: '(text, mentionedIds) => void', description: 'Trimmed text and who was @mentioned, to notify them.' },
        { name: 'mentionOptions', type: 'MentionOption[]', description: 'People to mention; empty turns suggestions off.' },
        { name: 'value / onChange', type: 'string / (text) => void', description: 'Control the draft (e.g. keep it per conversation); otherwise the box clears after sending.' },
        { name: 'submitLabel / submitIcon', type: 'string / ReactNode', default: '"Comment"', description: 'With an icon the button is icon-only and the label names it.' },
        { name: 'submitOnEnter', type: 'boolean', description: 'Chat: Enter sends, Shift+Enter is a new line. Otherwise Ctrl/⌘+Enter sends. Neither sends while an input method is composing (Vietnamese Telex / VNI, Japanese, Chinese, Korean): that Enter only confirms the word.' },
        { name: 'author / tools / rows / placement', type: '{ name; initials } / ReactNode / number / "top" | "bottom"', description: 'Avatar; extra buttons; height; suggestions open upward at the bottom of a screen.' },
      ],
    },
  ],
  a11y: ['The text area is named by `aria-label`; the mention list is a listbox driven by the arrow keys.', 'Keys that confirm an IME composition (Enter, arrows) go to the input method, never to send or to the mention list.', 'An icon-only send button is named by `submitLabel`.'],
  demos: [
    { title: 'Incident update with @mentions', Demo: Thread },
    {
      title: 'Chat composer',
      description: 'Enter sends, Shift+Enter adds a line.',
      Demo: () => (
        <CommentBox
          aria-label="Message Duc Nguyen"
          mentionOptions={PEOPLE}
          placeholder="Message Duc…"
          rows={1}
          submitOnEnter
          submitLabel="Send"
          submitIcon={<PaperPlane />}
          tools={
            <Button isIconOnly variant="ghost" aria-label="Attach a file">
              <Paperclip />
            </Button>
          }
          onSubmit={() => {}}
        />
      ),
    },
  ],
}
