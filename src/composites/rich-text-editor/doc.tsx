import { useState } from 'react'
import { Button } from '@heroui/react'
import { PaperPlane } from '@gravity-ui/icons'
import type { CompositeDoc } from '../types'
import { isRichTextEmpty, RichTextContent, RichTextEditor } from './component'

const PEOPLE = [
  { id: 'mai', label: 'Mai Tran', description: 'Design' },
  { id: 'linh', label: 'Linh Pham', description: 'Engineering' },
  { id: 'quan', label: 'Quan Le', description: 'Support' },
]

function Document() {
  const [html, setHtml] = useState('<h2>Launch plan</h2><p>Ship <strong>v2.4</strong> on Tuesday. Notes live in the <a href="https://example.com">wiki</a>.</p><ul><li><p>Freeze on Monday</p></li><li><p>Blog post at 10:00</p></li></ul>')
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <RichTextEditor label="Description" value={html} onChange={setHtml} mentions={PEOPLE} description="Type @ to mention someone." />
      <details className="text-xs text-muted">
        <summary>HTML out</summary>
        <code className="break-all">{html}</code>
      </details>
    </div>
  )
}

function Composer() {
  const [html, setHtml] = useState('')
  const [sent, setSent] = useState<string[]>([])
  const send = () => {
    if (isRichTextEmpty(html)) return
    setSent((s) => [...s, html])
    setHtml('')
  }
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      {sent.map((m, i) => (
        <RichTextContent key={i} html={m} className="rounded-2xl bg-surface-secondary px-3 py-2" />
      ))}
      <RichTextEditor
        aria-label="Message"
        toolbar="basic"
        minHeight={56}
        maxHeight={200}
        placeholder="Write a message…"
        value={html}
        onChange={setHtml}
        onSubmit={send}
        mentions={PEOPLE}
        footer={
          <>
            <span className="text-xs text-muted">Ctrl + Enter sends</span>
            <Button size="sm" className="ms-auto" isDisabled={isRichTextEmpty(html)} onPress={send}>
              <PaperPlane />
              Send
            </Button>
          </>
        }
      />
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'rich-text-editor',
  name: 'RichTextEditor',
  group: 'Inputs & feedback',
  description:
    'Rich text on Tiptap (the engine behind Mantine RichTextEditor): headings, bold to code, links, images, lists, quotes, code blocks and @mentions, with a HeroUI toolbar, field styling, undo / redo and Ctrl + Enter to submit. HTML in and out; `RichTextContent` shows saved HTML read-only.',
  covers: ['Mantine RichTextEditor', 'AntD-style rich editor', 'Notion / Linear comment editor', 'email composer'],
  builtFrom: ['Toolbar', 'ToggleButton', 'Button', 'Popover', 'TextField', 'Label', 'Separator', '@tiptap/react'],
  props: [
    {
      component: 'RichTextEditor',
      rows: [
        { name: 'value / defaultValue / onChange', type: 'string (HTML)', description: 'Controlled or not; onChange gives "" when empty, plus the Tiptap editor.' },
        { name: 'label / aria-label / description', type: 'ReactNode', description: 'Field label (or a hidden name) and help text.' },
        { name: 'isInvalid / errorMessage', type: 'boolean / ReactNode', description: 'Red border and an error under the field.' },
        { name: 'isDisabled / isReadOnly', type: 'boolean', description: 'No editing; read-only hides the toolbar.' },
        { name: 'toolbar', type: '"basic" | "full" | RichTextTool[] | false', default: '"full"', description: 'Which tools show. Shortcuts work even without a toolbar.' },
        { name: 'minHeight / maxHeight', type: 'number', default: '120 / none', description: 'Text area height; it scrolls past maxHeight.' },
        { name: 'mentions', type: 'RichTextMention[] | (query) => RichTextMention[]', description: '@ opens a list; ↑ ↓ pick, Enter inserts, Esc closes.' },
        { name: 'onImageUpload', type: '(file) => Promise<string>', description: 'Upload a picked image and return its URL; otherwise the tool asks for a URL.' },
        { name: 'onSubmit', type: '(html, editor) => void', description: 'Ctrl / ⌘ + Enter.' },
        { name: 'footer', type: 'ReactNode', description: 'A row under the text for Send, Attach and hints.' },
      ],
    },
    {
      component: 'RichTextContent',
      rows: [
        { name: 'html', type: 'string', description: 'Saved HTML; unknown tags and attributes are dropped by the schema.' },
        { name: 'size', type: '"sm" | "md"', default: '"sm"', description: 'Text size.' },
      ],
    },
    {
      component: 'Helpers',
      rows: [
        { name: 'isRichTextEmpty(html)', type: 'boolean', description: 'No text, image or mention: disable Send.' },
        { name: 'RICH_TEXT_TOOLS', type: '{ basic, full }', description: 'The two tool sets, to extend your own list.' },
      ],
    },
  ],
  a11y: [
    'The text area is a multiline textbox named by the label and described by the help and error text.',
    'The toolbar is one tab stop with arrow keys between tools (Toolbar); toggles say whether they are on, and carry aria-keyshortcuts.',
    'The mention list is a listbox driven from the keyboard; the number of matches is announced.',
    'Links open a small form instead of a browser prompt; Unlink removes one.',
  ],
  demos: [
    { title: 'Document with mentions', Demo: Document },
    { title: 'Chat composer', description: 'basic toolbar, Ctrl + Enter sends, RichTextContent shows the sent messages.', Demo: Composer },
    {
      title: 'States',
      Demo: () => (
        <div className="flex w-full max-w-lg flex-col gap-4">
          <RichTextEditor label="Invalid" isInvalid errorMessage="Write at least one sentence." toolbar={['bold', 'italic', 'link']} minHeight={56} />
          <RichTextEditor label="Read-only" isReadOnly defaultValue="<p>This text cannot be changed.</p>" minHeight={40} />
        </div>
      ),
    },
  ],
}
