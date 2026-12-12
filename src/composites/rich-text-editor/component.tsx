'use client'

import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Image from '@tiptap/extension-image'
import Mention from '@tiptap/extension-mention'
import { Button, Input, Label, Popover, Separator, TextField, ToggleButton, Toolbar } from '@heroui/react'
import {
  ArrowUturnCcwLeft,
  ArrowUturnCwRight,
  Bold,
  Code,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  ListOl,
  ListUl,
  Picture,
  QuoteOpen,
  Strikethrough,
  Terminal,
  Underline,
} from '@gravity-ui/icons'
import { tv } from 'tailwind-variants'
import { proseClass } from '../markdown-view/component'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export type RichTextTool = 'bold' | 'italic' | 'underline' | 'strike' | 'code' | 'h2' | 'h3' | 'bulletList' | 'orderedList' | 'blockquote' | 'codeBlock' | 'link' | 'image' | 'undo' | 'redo'

/** Tool sets: `basic` for comments and chat, `full` for documents and email. */
export const RICH_TEXT_TOOLS: Record<'basic' | 'full', RichTextTool[]> = {
  basic: ['bold', 'italic', 'strike', 'code', 'link', 'bulletList', 'orderedList'],
  full: ['undo', 'redo', 'h2', 'h3', 'bold', 'italic', 'underline', 'strike', 'code', 'link', 'image', 'bulletList', 'orderedList', 'blockquote', 'codeBlock'],
}

export interface RichTextMention {
  id: string
  label: string
  description?: string
}

const frame = tv({
  slots: {
    box: 'flex flex-col overflow-hidden rounded-field border bg-field text-field-foreground shadow-field transition-colors focus-within:ring-2 focus-within:ring-focus',
    content: `${proseClass} min-w-0 overflow-y-auto px-3 py-2.5 text-sm leading-6 outline-none [&_.is-editor-empty:first-child]:before:pointer-events-none [&_.is-editor-empty:first-child]:before:float-start [&_.is-editor-empty:first-child]:before:h-0 [&_.is-editor-empty:first-child]:before:text-field-placeholder [&_.is-editor-empty:first-child]:before:content-[attr(data-placeholder)] [&_.mention]:rounded-md [&_.mention]:bg-accent-soft [&_.mention]:px-1 [&_.mention]:text-accent-soft-foreground`,
  },
  variants: {
    invalid: { true: { box: 'border-danger' }, false: { box: 'border-transparent' } },
    disabled: { true: { box: 'opacity-50' } },
  },
})

export interface RichTextEditorProps extends DomProps {
  /** HTML (what `onChange` gives back). Controlled when set. */
  value?: string
  defaultValue?: string
  onChange?: (html: string, editor: Editor) => void
  label?: ReactNode
  /** Names the editor when there is no visible label. */
  'aria-label'?: string
  description?: ReactNode
  errorMessage?: ReactNode
  isInvalid?: boolean
  isDisabled?: boolean
  isReadOnly?: boolean
  placeholder?: string
  /** `basic`, `full` (default), your own list of tools, or false for none (shortcuts still work). */
  toolbar?: 'basic' | 'full' | RichTextTool[] | false
  minHeight?: number
  maxHeight?: number
  /** People to @mention: a list (filtered by what is typed) or a function of the query. */
  mentions?: RichTextMention[] | ((query: string) => RichTextMention[])
  /** Upload a picked image and resolve with its URL; without it the image tool asks for a URL. */
  onImageUpload?: (file: File) => Promise<string>
  /** Ctrl / ⌘ + Enter: send a message or save. */
  onSubmit?: (html: string, editor: Editor) => void
  /** Buttons under the text: attach, send. */
  footer?: ReactNode
  autoFocus?: boolean
  className?: string
}

function LinkTool({ editor, label, disabled }: { editor: Editor; label: string; disabled?: boolean }) {
  const { t } = useKitI18n()
  const [open, setOpen] = useState(false)
  const [href, setHref] = useState('')
  const active = useEditorState({ editor, selector: (s) => s.editor.isActive('link') })
  const apply = () => {
    const url = href.trim()
    if (!url) editor.chain().focus().extendMarkRange('link').unsetLink().run()
    else editor.chain().focus().extendMarkRange('link').setLink({ href: /^[a-z][a-z0-9+.-]*:|^\/|^#/i.test(url) ? url : `https://${url}` }).run()
    setOpen(false)
  }
  return (
    <Popover
      isOpen={open}
      onOpenChange={(o) => {
        if (o) setHref((editor.getAttributes('link').href as string | undefined) ?? '')
        setOpen(o)
      }}
    >
      <Button size="sm" variant={active ? 'secondary' : 'ghost'} isIconOnly aria-label={label} aria-pressed={active} isDisabled={disabled}>
        <LinkIcon />
      </Button>
      <Popover.Content className="w-72">
        <Popover.Dialog aria-label={label}>
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault()
              apply()
            }}
          >
            <TextField value={href} onChange={setHref} autoFocus>
              <Label>{t('rte.linkUrl')}</Label>
              <Input placeholder="https://" inputMode="url" />
            </TextField>
            <div className="flex justify-end gap-2">
              {active && (
                <Button
                  size="sm"
                  variant="ghost"
                  onPress={() => {
                    editor.chain().focus().extendMarkRange('link').unsetLink().run()
                    setOpen(false)
                  }}
                >
                  {t('rte.unlink')}
                </Button>
              )}
              <Button size="sm" type="submit">
                {t('rte.apply')}
              </Button>
            </div>
          </form>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  )
}

function ImageTool({ editor, label, disabled, onUpload }: { editor: Editor; label: string; disabled?: boolean; onUpload?: (file: File) => Promise<string> }) {
  const { t } = useKitI18n()
  const file = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [src, setSrc] = useState('')
  const [alt, setAlt] = useState('')
  const [busy, setBusy] = useState(false)
  if (onUpload) {
    return (
      <>
        <Button size="sm" variant="ghost" isIconOnly aria-label={label} isDisabled={disabled || busy} onPress={() => file.current?.click()}>
          <Picture />
        </Button>
        <input
          ref={file}
          type="file"
          accept="image/*"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={async (e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (!f) return
            setBusy(true)
            try {
              const url = await onUpload(f)
              editor.chain().focus().setImage({ src: url, alt: f.name.replace(/\.[^.]+$/, '') }).run()
            } finally {
              setBusy(false)
            }
          }}
        />
      </>
    )
  }
  return (
    <Popover isOpen={open} onOpenChange={setOpen}>
      <Button size="sm" variant="ghost" isIconOnly aria-label={label} isDisabled={disabled}>
        <Picture />
      </Button>
      <Popover.Content className="w-72">
        <Popover.Dialog aria-label={label}>
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault()
              if (/^https?:\/\//i.test(src.trim())) editor.chain().focus().setImage({ src: src.trim(), alt }).run()
              setSrc('')
              setAlt('')
              setOpen(false)
            }}
          >
            <TextField value={src} onChange={setSrc} autoFocus isRequired>
              <Label>{t('rte.imageUrl')}</Label>
              <Input placeholder="https://" inputMode="url" />
            </TextField>
            <TextField value={alt} onChange={setAlt}>
              <Label>{t('rte.imageAlt')}</Label>
              <Input />
            </TextField>
            <div className="flex justify-end">
              <Button size="sm" type="submit">
                {t('rte.insert')}
              </Button>
            </div>
          </form>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  )
}

function Tools({ editor, tools, disabled, onImageUpload }: { editor: Editor; tools: RichTextTool[]; disabled?: boolean; onImageUpload?: (file: File) => Promise<string> }) {
  const { t } = useKitI18n()
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      underline: e.isActive('underline'),
      strike: e.isActive('strike'),
      code: e.isActive('code'),
      h2: e.isActive('heading', { level: 2 }),
      h3: e.isActive('heading', { level: 3 }),
      bulletList: e.isActive('bulletList'),
      orderedList: e.isActive('orderedList'),
      blockquote: e.isActive('blockquote'),
      codeBlock: e.isActive('codeBlock'),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  })
  const toggles: Partial<Record<RichTextTool, { icon: ReactNode; run: () => void; key: string }>> = {
    bold: { icon: <Bold />, run: () => editor.chain().focus().toggleBold().run(), key: 'Ctrl+B' },
    italic: { icon: <Italic />, run: () => editor.chain().focus().toggleItalic().run(), key: 'Ctrl+I' },
    underline: { icon: <Underline />, run: () => editor.chain().focus().toggleUnderline().run(), key: 'Ctrl+U' },
    strike: { icon: <Strikethrough />, run: () => editor.chain().focus().toggleStrike().run(), key: 'Ctrl+Shift+S' },
    code: { icon: <Code />, run: () => editor.chain().focus().toggleCode().run(), key: 'Ctrl+E' },
    h2: { icon: <Heading2 />, run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), key: 'Ctrl+Alt+2' },
    h3: { icon: <Heading3 />, run: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), key: 'Ctrl+Alt+3' },
    bulletList: { icon: <ListUl />, run: () => editor.chain().focus().toggleBulletList().run(), key: 'Ctrl+Shift+8' },
    orderedList: { icon: <ListOl />, run: () => editor.chain().focus().toggleOrderedList().run(), key: 'Ctrl+Shift+7' },
    blockquote: { icon: <QuoteOpen />, run: () => editor.chain().focus().toggleBlockquote().run(), key: 'Ctrl+Shift+B' },
    codeBlock: { icon: <Terminal />, run: () => editor.chain().focus().toggleCodeBlock().run(), key: 'Ctrl+Alt+C' },
  }
  // Groups are split by a separator: history, headings, inline marks, blocks.
  const groupOf = (tool: RichTextTool) => (tool === 'undo' || tool === 'redo' ? 0 : tool === 'h2' || tool === 'h3' ? 1 : ['bulletList', 'orderedList', 'blockquote', 'codeBlock', 'image'].includes(tool) ? 3 : 2)
  const out: ReactNode[] = []
  tools.forEach((tool, i) => {
    if (i > 0 && groupOf(tools[i - 1]) !== groupOf(tool)) out.push(<Separator key={`s${i}`} orientation="vertical" className="mx-1 h-5" />)
    const name = t(`rte.${tool}` as 'rte.bold')
    if (tool === 'undo' || tool === 'redo') {
      out.push(
        <Button
          key={tool}
          size="sm"
          variant="ghost"
          isIconOnly
          aria-label={name}
          isDisabled={disabled || !(tool === 'undo' ? state.canUndo : state.canRedo)}
          onPress={() => (tool === 'undo' ? editor.chain().focus().undo().run() : editor.chain().focus().redo().run())}
        >
          {tool === 'undo' ? <ArrowUturnCcwLeft /> : <ArrowUturnCwRight />}
        </Button>,
      )
    } else if (tool === 'link') out.push(<LinkTool key={tool} editor={editor} label={name} disabled={disabled} />)
    else if (tool === 'image') out.push(<ImageTool key={tool} editor={editor} label={name} disabled={disabled} onUpload={onImageUpload} />)
    else {
      const def = toggles[tool]
      if (!def) return
      out.push(
        <ToggleButton key={tool} size="sm" variant="ghost" isIconOnly aria-label={name} aria-keyshortcuts={def.key} isSelected={Boolean(state[tool as keyof typeof state])} isDisabled={disabled} onChange={def.run}>
          {def.icon}
        </ToggleButton>,
      )
    }
  })
  return (
    <Toolbar aria-label={t('rte.toolbar')} className="flex flex-wrap items-center gap-0.5 border-b border-separator px-1.5 py-1">
      {out}
    </Toolbar>
  )
}

interface SuggestState {
  items: RichTextMention[]
  index: number
  rect: DOMRect | null
  command: (attrs: { id: string; label: string }) => void
}

/**
 * Rich text editing on Tiptap (what Mantine's RichTextEditor uses): headings, marks, lists, quotes, code, links, images
 * and @mentions, with a HeroUI toolbar and field styling. Value in and out is HTML that Tiptap's schema has cleaned.
 */
export function RichTextEditor({
  value,
  defaultValue,
  onChange,
  label,
  'aria-label': ariaLabel,
  description,
  errorMessage,
  isInvalid,
  isDisabled,
  isReadOnly,
  placeholder,
  toolbar = 'full',
  minHeight = 120,
  maxHeight,
  mentions,
  onImageUpload,
  onSubmit,
  footer,
  autoFocus,
  className,
  ...rest
}: RichTextEditorProps) {
  const { t } = useKitI18n()
  const labelId = useId()
  const descId = useId()
  const errId = useId()
  const listId = useId()
  const s = frame({ invalid: Boolean(isInvalid), disabled: Boolean(isDisabled) })
  const [suggest, setSuggest] = useState<SuggestState | null>(null)
  const latest = useRef({ onChange, onSubmit, mentions, suggest })
  latest.current = { onChange, onSubmit, mentions, suggest }

  const editor = useEditor({
    immediatelyRender: true,
    shouldRerenderOnTransaction: false,
    editable: !isDisabled && !isReadOnly,
    autofocus: autoFocus ? 'end' : false,
    content: value ?? defaultValue ?? '',
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true, defaultProtocol: 'https', HTMLAttributes: { rel: 'noreferrer noopener', target: '_blank' } },
      }),
      Image.configure({ HTMLAttributes: { loading: 'lazy' } }),
      Placeholder.configure({ placeholder: placeholder ?? t('rte.placeholder') }),
      ...(mentions
        ? [
            Mention.configure({
              HTMLAttributes: { class: 'mention' },
              suggestion: {
                items: ({ query }: { query: string }) => {
                  const src = latest.current.mentions ?? []
                  const q = query.toLowerCase()
                  return (typeof src === 'function' ? src(query) : src.filter((o) => o.label.toLowerCase().includes(q))).slice(0, 8)
                },
                render: () => ({
                  onStart: (p) => setSuggest({ items: p.items as RichTextMention[], index: 0, rect: p.clientRect?.() ?? null, command: p.command }),
                  onUpdate: (p) => setSuggest({ items: p.items as RichTextMention[], index: 0, rect: p.clientRect?.() ?? null, command: p.command }),
                  onKeyDown: ({ event }) => {
                    const cur = latest.current.suggest
                    if (!cur) return false
                    const n = cur.items.length
                    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                      if (n) setSuggest({ ...cur, index: (cur.index + (event.key === 'ArrowDown' ? 1 : n - 1)) % n })
                      return true
                    }
                    if (event.key === 'Enter' || event.key === 'Tab') {
                      const it = cur.items[cur.index]
                      if (!it) return false
                      cur.command({ id: it.id, label: it.label })
                      return true
                    }
                    if (event.key === 'Escape') {
                      setSuggest(null)
                      return true
                    }
                    return false
                  },
                  onExit: () => setSuggest(null),
                }),
              },
            }),
          ]
        : []),
    ],
    editorProps: {
      attributes: {
        role: 'textbox',
        'aria-multiline': 'true',
        ...(label ? { 'aria-labelledby': labelId } : { 'aria-label': ariaLabel ?? t('rte.label') }),
        ...(description || (isInvalid && errorMessage) ? { 'aria-describedby': [description && descId, isInvalid && errorMessage && errId].filter(Boolean).join(' ') } : {}),
        ...(isInvalid ? { 'aria-invalid': 'true' } : {}),
        ...(isReadOnly ? { 'aria-readonly': 'true' } : {}),
        class: s.content(),
        style: `min-height:${minHeight}px;${maxHeight ? `max-height:${maxHeight}px;` : ''}`,
      },
      handleKeyDown: (_view, event) => {
        if (latest.current.suggest) return false
        if (event.key === 'Enter' && (event.metaKey || event.ctrlKey) && latest.current.onSubmit && editorRef.current) {
          latest.current.onSubmit(editorRef.current.getHTML(), editorRef.current)
          return true
        }
        return false
      },
    },
    onUpdate: ({ editor: e }) => latest.current.onChange?.(e.isEmpty ? '' : e.getHTML(), e),
  })
  const editorRef = useRef<Editor | null>(editor)
  editorRef.current = editor

  // Controlled value: write it in when it differs from what the editor holds (an outside reset after sending).
  useEffect(() => {
    if (!editor || editor.isDestroyed || value === undefined) return
    const current = editor.isEmpty ? '' : editor.getHTML()
    if (value !== current) editor.commands.setContent(value, { emitUpdate: false })
  }, [editor, value])

  useEffect(() => {
    if (editor && !editor.isDestroyed) editor.setEditable(!isDisabled && !isReadOnly)
  }, [editor, isDisabled, isReadOnly])

  const tools = toolbar === false ? [] : Array.isArray(toolbar) ? toolbar : RICH_TEXT_TOOLS[toolbar]

  return (
    <div {...rest} className={`flex w-full flex-col gap-1.5 ${className ?? ''}`}>
      {label && (
        <Label id={labelId} onClick={() => editor?.commands.focus()}>
          {label}
        </Label>
      )}
      <div className={s.box()}>
        {editor && tools.length > 0 && !isReadOnly && <Tools editor={editor} tools={tools} disabled={isDisabled} onImageUpload={onImageUpload} />}
        <EditorContent editor={editor} />
        {footer && <div className="flex flex-wrap items-center gap-2 border-t border-separator px-2 py-1.5">{footer}</div>}
      </div>
      {description && (
        <p id={descId} className="text-xs text-muted">
          {description}
        </p>
      )}
      {isInvalid && errorMessage && (
        <p id={errId} className="text-xs text-danger">
          {errorMessage}
        </p>
      )}
      {suggest && suggest.rect && (
        <div
          role="listbox"
          id={listId}
          aria-label={t('rte.mentionList')}
          className="fixed z-50 min-w-48 rounded-2xl bg-overlay p-1 text-sm text-overlay-foreground shadow-overlay"
          style={{ top: suggest.rect.bottom + 6, left: suggest.rect.left }}
        >
          {suggest.items.length === 0 ? (
            <div className="px-2.5 py-1.5 text-muted">{t('rte.noMention')}</div>
          ) : (
            suggest.items.map((it, i) => (
              <div
                key={it.id}
                role="option"
                aria-selected={i === suggest.index}
                className={`flex cursor-pointer flex-col rounded-xl px-2.5 py-1.5 ${i === suggest.index ? 'bg-default' : ''}`}
                onMouseDown={(e) => {
                  e.preventDefault()
                  suggest.command({ id: it.id, label: it.label })
                }}
              >
                <span className="font-medium">{it.label}</span>
                {it.description && <span className="text-xs text-muted">{it.description}</span>}
              </div>
            ))
          )}
          <span className="sr-only" aria-live="polite">
            {t('rte.mentionCount', { count: suggest.items.length })}
          </span>
        </div>
      )}
    </div>
  )
}

export interface RichTextContentProps extends DomProps {
  /** HTML saved from RichTextEditor. It goes through the same schema, so tags and attributes it does not know are dropped. */
  html: string
  size?: 'sm' | 'md'
  className?: string
}

/** Shows saved RichTextEditor HTML read-only, cleaned by the editor's schema (scripts, styles and unknown attributes are dropped). */
export function RichTextContent({ html, size = 'sm', className, ...rest }: RichTextContentProps) {
  const editor = useEditor({
    immediatelyRender: true,
    editable: false,
    content: html,
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: true, HTMLAttributes: { rel: 'noreferrer noopener', target: '_blank' } } }), Image, Mention.configure({ HTMLAttributes: { class: 'mention' } })],
    editorProps: { attributes: { class: `${proseClass} outline-none ${size === 'sm' ? 'text-sm leading-6' : ''} [&_.mention]:rounded-md [&_.mention]:bg-accent-soft [&_.mention]:px-1 [&_.mention]:text-accent-soft-foreground` } },
  })
  useEffect(() => {
    if (editor && !editor.isDestroyed && html !== editor.getHTML()) editor.commands.setContent(html, { emitUpdate: false })
  }, [editor, html])
  return (
    <div {...rest} className={className}>
      <EditorContent editor={editor} />
    </div>
  )
}

/** True when saved HTML has no text, image or mention (an empty `<p></p>` counts as empty). */
export const isRichTextEmpty = (html: string) => !html || (!/<(img|span[^>]*data-type="mention")/i.test(html) && !html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim())
