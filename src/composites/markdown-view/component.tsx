'use client'

import { Fragment, useMemo, type ReactNode } from 'react'
import { Checkbox, Link } from '@heroui/react'
import { tv } from 'tailwind-variants'
import { CodeBlock } from '../code-block/component'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

/**
 * Typography for rich text (Markdown, editor content), in tokens only: the kit has no Tailwind typography plugin.
 * Put it on the element that holds the rendered blocks. RichTextEditor uses it for its editable area.
 */
export const proseClass = [
  'text-foreground leading-7 break-words',
  '[&>*+*]:mt-3',
  '[&_h1]:text-2xl [&_h1]:font-semibold [&_h1]:tracking-tight',
  '[&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight',
  '[&_h3]:text-lg [&_h3]:font-semibold',
  '[&_h4]:font-semibold [&_h5]:font-semibold [&_h6]:font-semibold [&_h6]:text-muted',
  '[&_ul]:list-disc [&_ul]:ps-6 [&_ol]:list-decimal [&_ol]:ps-6 [&_li+li]:mt-1 [&_li>ul]:mt-1 [&_li>ol]:mt-1',
  '[&_blockquote]:border-s-4 [&_blockquote]:border-separator [&_blockquote]:ps-4 [&_blockquote]:text-muted',
  '[&_:not(pre)>code]:rounded-md [&_:not(pre)>code]:bg-default [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.875em]',
  '[&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-default [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-sm',
  '[&_hr]:border-separator [&_img]:max-w-full [&_img]:rounded-xl',
  '[&_a]:text-accent [&_a]:underline-offset-2 hover:[&_a]:underline',
  '[&_table]:w-full [&_table]:border-collapse [&_table]:text-sm [&_th]:border-b [&_th]:border-separator [&_th]:px-3 [&_th]:py-2 [&_th]:text-start [&_th]:font-medium [&_th]:text-muted [&_td]:border-b [&_td]:border-separator [&_td]:px-3 [&_td]:py-2',
].join(' ')

const view = tv({
  base: proseClass,
  variants: { size: { sm: 'text-sm leading-6', md: 'text-base' } },
  defaultVariants: { size: 'md' },
})

type Align = 'start' | 'center' | 'end' | undefined
type ListItem = { checked: boolean | null; blocks: Block[] }
type Block =
  | { t: 'h'; level: number; text: string }
  | { t: 'p'; text: string }
  | { t: 'code'; lang: string; text: string }
  | { t: 'quote'; blocks: Block[] }
  | { t: 'list'; ordered: boolean; start: number; items: ListItem[] }
  | { t: 'hr' }
  | { t: 'table'; head: string[]; align: Align[]; rows: string[][] }

const FENCE = /^\s{0,3}(```+|~~~+)\s*([\w+#.-]*)/
const HEADING = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/
const HR = /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/
const QUOTE = /^\s{0,3}>/
const LIST = /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/
const TABLE_SEP = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/

const indentOf = (l: string) => l.length - l.trimStart().length
const isBlockStart = (l: string) => FENCE.test(l) || HEADING.test(l) || HR.test(l) || QUOTE.test(l) || LIST.test(l)
const cells = (row: string) => row.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'))

/** Splits Markdown into blocks (CommonMark's common subset plus GFM tables and task lists). */
export function parseMarkdown(src: string): Block[] {
  const lines = src.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n')
  const out: Block[] = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i++
      continue
    }
    let m = FENCE.exec(line)
    if (m) {
      const fence = m[1]
      const body: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith(fence)) body.push(lines[i++])
      i++
      out.push({ t: 'code', lang: m[2], text: body.join('\n') })
      continue
    }
    if ((m = HEADING.exec(line))) {
      out.push({ t: 'h', level: m[1].length, text: m[2] })
      i++
      continue
    }
    if (HR.test(line)) {
      out.push({ t: 'hr' })
      i++
      continue
    }
    if (QUOTE.test(line)) {
      const body: string[] = []
      while (i < lines.length && lines[i].trim() && (QUOTE.test(lines[i]) || !isBlockStart(lines[i]))) body.push(lines[i++].replace(/^\s{0,3}>\s?/, ''))
      out.push({ t: 'quote', blocks: parseMarkdown(body.join('\n')) })
      continue
    }
    if (line.includes('|') && i + 1 < lines.length && TABLE_SEP.test(lines[i + 1]) && lines[i + 1].includes('-')) {
      const head = cells(line)
      const align: Align[] = cells(lines[i + 1]).map((c) => (c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'end' : c.startsWith(':') ? 'start' : undefined))
      i += 2
      const rows: string[][] = []
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) rows.push(cells(lines[i++]))
      out.push({ t: 'table', head, align, rows })
      continue
    }
    if ((m = LIST.exec(line))) {
      const base = m[1].length
      const ordered = /\d/.test(m[2])
      const start = ordered ? parseInt(m[2], 10) : 1
      const items: ListItem[] = []
      while (i < lines.length) {
        // Blank lines between two items keep the list going.
        if (!lines[i].trim()) {
          let j = i
          while (j < lines.length && !lines[j].trim()) j++
          const next = j < lines.length ? LIST.exec(lines[j]) : null
          if (next && next[1].length === base && /\d/.test(next[2]) === ordered) {
            i = j
            continue
          }
          break
        }
        const lm = LIST.exec(lines[i])
        if (!lm || lm[1].length !== base || /\d/.test(lm[2]) !== ordered) break
        const contentIndent = lm[1].length + lm[2].length + 1
        const content = [lm[3]]
        i++
        while (i < lines.length) {
          const l = lines[i]
          if (!l.trim()) {
            let j = i
            while (j < lines.length && !lines[j].trim()) j++
            if (j < lines.length && indentOf(lines[j]) >= contentIndent) {
              content.push('')
              i++
              continue
            }
            break
          }
          const ind = indentOf(l)
          if (ind > base) {
            content.push(l.slice(Math.min(ind, contentIndent)))
            i++
            continue
          }
          if (isBlockStart(l)) break
          content.push(l.trim()) // lazy continuation of the item's paragraph
          i++
        }
        const task = /^\[([ xX])\]\s+/.exec(content[0])
        if (task) content[0] = content[0].slice(task[0].length)
        items.push({ checked: task ? task[1] !== ' ' : null, blocks: parseMarkdown(content.join('\n')) })
      }
      out.push({ t: 'list', ordered, start, items })
      continue
    }
    const para: string[] = [line]
    i++
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i]) && !(lines[i].includes('|') && TABLE_SEP.test(lines[i + 1] ?? ''))) para.push(lines[i++])
    out.push({ t: 'p', text: para.map((l) => l.replace(/^\s+/, '')).join('\n') })
  }
  return out
}

/** Only links that cannot run script: http(s), mailto, tel, and relative or in-page addresses. */
export function safeUrl(url: string): string | undefined {
  const u = url.trim()
  if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return /^(https?|mailto|tel):/i.test(u) ? u : undefined
  return u
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')

const INLINE =
  /\\([\\`*_{}[\]()#+\-.!~|>])|(`+)([\s\S]*?[^`])\2(?!`)|!\[([^\]]*)\]\(\s*<?((?:[^()\s<>]|\([^()\s]*\))+)>?(?:\s+"([^"]*)")?\s*\)|\[((?:[^[\]]|\[[^\]]*\])*)\]\(\s*<?((?:[^()\s<>]|\([^()\s]*\))+)>?(?:\s+"([^"]*)")?\s*\)|<((?:https?:\/\/|mailto:)[^>\s]+)>|(https?:\/\/[^\s<]*[^\s<.,:;"')\]!?])|\*\*(?=\S)([\s\S]*?\S)\*\*|__(?=\S)([\s\S]*?\S)__|\*(?=[^\s*])([\s\S]*?[^\s*])\*|(?<![\w])_(?=\S)([\s\S]*?\S)_(?![\w])|~~(?=\S)([\s\S]*?\S)~~|( {2,}|\\)\n/g

/** Inline Markdown to React elements: never HTML, so nothing in the text can inject markup or script. */
export function renderInline(text: string, keyBase = 'i', external?: (href: string) => boolean): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  let k = 0
  const key = () => `${keyBase}-${k++}`
  const re = new RegExp(INLINE.source, 'g')
  let m: RegExpExecArray | null
  const link = (href: string, children: ReactNode, title?: string) => {
    const safe = safeUrl(href)
    if (!safe) return <Fragment key={key()}>{children}</Fragment>
    const ext = external ? external(safe) : /^https?:\/\//i.test(safe)
    return (
      <Link key={key()} href={safe} aria-description={title} target={ext ? '_blank' : undefined} rel={ext ? 'noreferrer noopener' : undefined}>
        {children}
      </Link>
    )
  }
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    if (m[1] !== undefined) out.push(m[1])
    else if (m[2] !== undefined) out.push(<code key={key()}>{m[3].replace(/^ (.*) $/, '$1')}</code>)
    else if (m[5] !== undefined) {
      const src = safeUrl(m[5])
      out.push(src ? <img key={key()} src={src} alt={m[4]} title={m[6]} loading="lazy" /> : m[4])
    } else if (m[8] !== undefined) out.push(link(m[8], renderInline(m[7], `${keyBase}-l${k}`, external), m[9]))
    else if (m[10] !== undefined) out.push(link(m[10], m[10].replace(/^mailto:/, '')))
    else if (m[11] !== undefined) out.push(link(m[11], m[11]))
    else if (m[12] !== undefined || m[13] !== undefined) out.push(<strong key={key()}>{renderInline(m[12] ?? m[13], `${keyBase}-b${k}`, external)}</strong>)
    else if (m[14] !== undefined || m[15] !== undefined) out.push(<em key={key()}>{renderInline(m[14] ?? m[15], `${keyBase}-e${k}`, external)}</em>)
    else if (m[16] !== undefined) out.push(<del key={key()}>{renderInline(m[16], `${keyBase}-s${k}`, external)}</del>)
    else if (m[17] !== undefined) out.push(<br key={key()} />)
    last = re.lastIndex
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

export interface MarkdownViewProps extends DomProps {
  /** The Markdown text. */
  children: string
  /** sm: comments, chat and cards · md: articles and docs. */
  size?: 'sm' | 'md'
  /** Give headings an id from their text, so a table of contents or a link can jump to them. */
  headingIds?: boolean
  /** Move every heading down (1 turns an h1 into an h2): use it when the page already has an h1. */
  headingOffset?: number
  /** Which links open in a new tab; default: every http(s) link. */
  isExternal?: (href: string) => boolean
  /** Task list checkboxes become clickable: called with the item's index among all task items. */
  onTaskToggle?: (index: number, checked: boolean) => void
  /** Fenced code uses the kit's CodeBlock (copy button); `false` keeps plain <pre>. */
  codeBlocks?: boolean
  className?: string
}

/**
 * Safe Markdown rendering: headings, paragraphs, emphasis, links, images, lists and task lists, quotes, code, rules and
 * tables. It builds React elements and never sets HTML, so user text cannot inject markup or `javascript:` links.
 */
export function MarkdownView({ children, size, headingIds, headingOffset = 0, isExternal, onTaskToggle, codeBlocks = true, className, ...rest }: MarkdownViewProps) {
  const { t } = useKitI18n()
  const blocks = useMemo(() => parseMarkdown(children ?? ''), [children])
  let task = 0
  const used = new Map<string, number>()
  const idFor = (text: string) => {
    const base = slugify(text.replace(/[*_`~[\]()]/g, '')) || 'section'
    const n = used.get(base) ?? 0
    used.set(base, n + 1)
    return n ? `${base}-${n}` : base
  }

  const renderBlocks = (list: Block[], path: string, tight = false): ReactNode[] =>
    list.map((b, bi) => {
      const k = `${path}.${bi}`
      switch (b.t) {
        case 'h': {
          const level = Math.min(6, b.level + headingOffset)
          const Tag = `h${level}` as 'h1'
          return (
            <Tag key={k} id={headingIds ? idFor(b.text) : undefined} className={headingIds ? 'scroll-mt-20' : undefined}>
              {renderInline(b.text, k, isExternal)}
            </Tag>
          )
        }
        case 'p':
          return tight ? <Fragment key={k}>{renderInline(b.text, k, isExternal)}</Fragment> : <p key={k}>{renderInline(b.text, k, isExternal)}</p>
        case 'hr':
          return <hr key={k} />
        case 'quote':
          return <blockquote key={k}>{renderBlocks(b.blocks, k)}</blockquote>
        case 'code':
          return codeBlocks ? (
            <CodeBlock key={k} code={b.text} language={b.lang || undefined} />
          ) : (
            <pre key={k}>
              <code>{b.text}</code>
            </pre>
          )
        case 'table':
          return (
            <div key={k} className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    {b.head.map((h, hi) => (
                      <th key={hi} scope="col" style={{ textAlign: b.align[hi] === 'end' ? 'end' : b.align[hi] }}>
                        {renderInline(h, `${k}h${hi}`, isExternal)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {b.rows.map((r, ri) => (
                    <tr key={ri}>
                      {b.head.map((_, ci) => (
                        <td key={ci} style={{ textAlign: b.align[ci] === 'end' ? 'end' : b.align[ci] }}>
                          {renderInline(r[ci] ?? '', `${k}r${ri}c${ci}`, isExternal)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        case 'list': {
          const Tag = b.ordered ? 'ol' : 'ul'
          const isTaskList = b.items.some((it) => it.checked !== null)
          return (
            <Tag key={k} start={b.ordered && b.start !== 1 ? b.start : undefined} className={isTaskList ? 'list-none! ps-1!' : undefined}>
              {b.items.map((it, ii) => {
                const single = it.blocks.length === 1 && it.blocks[0].t === 'p'
                const body = renderBlocks(it.blocks, `${k}.${ii}`, single)
                if (it.checked === null) return <li key={ii}>{body}</li>
                const index = task++
                return (
                  <li key={ii} className="flex items-start gap-2">
                    <Checkbox
                      className="mt-1"
                      isSelected={it.checked}
                      isReadOnly={!onTaskToggle}
                      aria-label={single ? (it.blocks[0] as { text: string }).text : t('markdown.task', { n: index + 1 })}
                      onChange={(v) => onTaskToggle?.(index, v)}
                    >
                      <Checkbox.Content>
                        <Checkbox.Control>
                          <Checkbox.Indicator />
                        </Checkbox.Control>
                      </Checkbox.Content>
                    </Checkbox>
                    <div className={it.checked ? 'min-w-0 text-muted line-through' : 'min-w-0'}>{body}</div>
                  </li>
                )
              })}
            </Tag>
          )
        }
      }
    })

  return (
    <div {...rest} className={view({ size, className })}>
      {renderBlocks(blocks, 'b')}
    </div>
  )
}

/** Headings of a Markdown text, with the ids MarkdownView gives them (`headingIds`): feed a table of contents or ScrollSpy. */
export function markdownHeadings(src: string, maxLevel = 3): { id: string; text: string; level: number }[] {
  const used = new Map<string, number>()
  const out: { id: string; text: string; level: number }[] = []
  const walk = (blocks: Block[]) => {
    for (const b of blocks) {
      if (b.t === 'h') {
        const text = b.text.replace(/[*_`~]/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        const base = slugify(b.text.replace(/[*_`~[\]()]/g, '')) || 'section'
        const n = used.get(base) ?? 0
        used.set(base, n + 1)
        if (b.level <= maxLevel) out.push({ id: n ? `${base}-${n}` : base, text, level: b.level })
      } else if (b.t === 'quote') walk(b.blocks)
    }
  }
  walk(parseMarkdown(src))
  return out
}
