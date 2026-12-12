import { useState } from 'react'
import type { CompositeDoc } from '../types'
import { MarkdownView, markdownHeadings } from './component'

const RELEASE = `## Release 2.4

Search is **twice as fast**, and saved views now sync across devices. Read the [migration notes](https://example.com/notes) before you upgrade.

### What changed

- Faster search on large workspaces
- Saved views sync across devices
  - including filters and column widths
- \`exportCsv()\` takes a \`delimiter\`

> Heads up: the old \`/v1/search\` endpoint stops on 1 March.

| Plan | Seats | Price |
| :--- | ---: | ---: |
| Starter | 5 | $0 |
| Team | 25 | $49 |

\`\`\`bash
npm install acme-sdk@2.4
\`\`\`
`

const UNSAFE = `Links that could run script are shown as text: [click me](javascript:alert(1)).

<script>alert('no')</script> stays plain text too.`

function Checklist() {
  const [md, setMd] = useState('- [x] Create the project\n- [ ] Invite the team\n- [ ] Connect a data source')
  return (
    <MarkdownView
      size="sm"
      onTaskToggle={(index, checked) => {
        let n = -1
        setMd((s) => s.replace(/^- \[[ xX]\]/gm, (box) => (++n === index ? `- [${checked ? 'x' : ' '}]` : box)))
      }}
    >
      {md}
    </MarkdownView>
  )
}

export const doc: CompositeDoc = {
  slug: 'markdown-view',
  name: 'MarkdownView',
  group: 'Data display',
  description:
    'Renders Markdown safely: headings, emphasis, links, images, lists and task lists, quotes, code (with copy), rules and GFM tables. It builds React elements and never sets HTML, so user text cannot inject markup or `javascript:` links. `proseClass` styles any rich text with tokens.',
  covers: ['react-markdown', 'Mantine TypographyStylesProvider', 'GitHub-flavoured Markdown preview'],
  builtFrom: ['Link', 'Checkbox', 'CodeBlock', 'semantic tokens'],
  props: [
    {
      component: 'MarkdownView',
      rows: [
        { name: 'children', type: 'string', description: 'The Markdown text.' },
        { name: 'size', type: '"sm" | "md"', default: '"md"', description: 'sm for comments, chat and cards; md for articles and docs.' },
        { name: 'headingIds', type: 'boolean', default: 'false', description: 'Give headings ids from their text, for a table of contents (`markdownHeadings()` returns the same ids).' },
        { name: 'headingOffset', type: 'number', default: '0', description: 'Move headings down a level or more when the page has its own h1.' },
        { name: 'onTaskToggle', type: '(index, checked) => void', description: 'Makes task-list checkboxes clickable.' },
        { name: 'isExternal', type: '(href) => boolean', description: 'Which links open in a new tab; default every http(s) link.' },
        { name: 'codeBlocks', type: 'boolean', default: 'true', description: 'Fenced code in CodeBlock (copy button); false keeps plain <pre>.' },
      ],
    },
    {
      component: 'Helpers',
      rows: [
        { name: 'proseClass', type: 'string', description: 'Token-only typography classes for any rich text container.' },
        { name: 'markdownHeadings(src, maxLevel?)', type: '{ id, text, level }[]', description: 'Headings with their ids, for a table of contents.' },
        { name: 'renderInline(text)', type: 'ReactNode[]', description: 'Inline Markdown only (bold, code, links) for a single line.' },
        { name: 'safeUrl(url)', type: 'string | undefined', description: 'The URL if it cannot run script (http, https, mailto, tel, relative).' },
      ],
    },
  ],
  a11y: [
    'Real headings, lists, tables with column headers and links, so screen readers navigate it like any page.',
    'Images keep their alt text; links to other sites open in a new tab with rel="noreferrer".',
    'Task items are checkboxes named by their text, read-only unless `onTaskToggle` is given.',
  ],
  demos: [
    { title: 'Release notes', Demo: () => <MarkdownView headingIds>{RELEASE}</MarkdownView> },
    { title: 'Task list you can tick', description: 'onTaskToggle writes the change back into the Markdown.', Demo: Checklist },
    {
      title: 'Table of contents',
      description: 'markdownHeadings() gives the ids that headingIds puts on the page.',
      Demo: () => (
        <ul className="text-sm">
          {markdownHeadings(RELEASE).map((h) => (
            <li key={h.id} style={{ paddingInlineStart: (h.level - 2) * 16 }}>
              #{h.id} — {h.text}
            </li>
          ))}
        </ul>
      ),
    },
    { title: 'Unsafe input stays text', Demo: () => <MarkdownView size="sm">{UNSAFE}</MarkdownView> },
  ],
}
