'use client'

import { Fragment, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Description, Label, TextArea, TextField } from '@heroui/react'
import { isComposing, type DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface MentionOption {
  id: string
  /** Inserted after the trigger character, e.g. "Linh Bui" → "@Linh Bui". */
  label: string
  description?: string
  avatar?: ReactNode
}

export interface MentionsProps extends DomProps {
  options: MentionOption[]
  value?: string
  defaultValue?: string
  onChange?: (text: string) => void
  /** Ids of the options mentioned in the text, in order. */
  onMentionsChange?: (ids: string[]) => void
  /** Character that opens the suggestions. */
  trigger?: string
  label?: ReactNode
  'aria-label'?: string
  placeholder?: string
  description?: ReactNode
  rows?: number
  /** Where the suggestions open; use "top" for a composer at the bottom of the screen. */
  placement?: 'top' | 'bottom'
  /** Runs for keys the suggestions do not use (e.g. Enter to send while the list is closed). */
  onKeyDown?: (e: KeyboardEvent<HTMLTextAreaElement>) => void
  maxSuggestions?: number
  isDisabled?: boolean
  className?: string
  textAreaClassName?: string
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Ids of options mentioned in `text`, longest names first so "Linh Bui" wins over "Linh". */
export function findMentions(text: string, options: MentionOption[], trigger = '@'): string[] {
  const sorted = [...options].sort((a, b) => b.label.length - a.label.length)
  const re = new RegExp(`${escape(trigger)}(${sorted.map((o) => escape(o.label)).join('|')})`, 'g')
  return sorted.length ? [...text.matchAll(re)].map((m) => sorted.find((o) => o.label === m[1])!.id) : []
}

/** Render text with mentions highlighted (for sent messages and comments). */
export function renderMentions(text: string, options: MentionOption[], { trigger = '@', className = 'rounded-md bg-accent-soft px-1 font-medium text-accent-soft-foreground' }: { trigger?: string; className?: string } = {}): ReactNode {
  if (!options.length) return text
  const sorted = [...options].sort((a, b) => b.label.length - a.label.length)
  const re = new RegExp(`(${escape(trigger)}(?:${sorted.map((o) => escape(o.label)).join('|')}))`, 'g')
  return text.split(re).map((part, i) =>
    i % 2 ? (
      <span key={i} className={className}>
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )
}

/**
 * A HeroUI TextArea that suggests people (or anything) after "@" (AntD Mentions).
 * Focus stays in the text: ↑/↓ move through suggestions (aria-activedescendant), Enter or Tab inserts, Esc closes.
 */
export function Mentions({
  options,
  value,
  defaultValue = '',
  onChange,
  onMentionsChange,
  trigger = '@',
  label,
  'aria-label': ariaLabel,
  placeholder,
  description,
  rows = 3,
  placement = 'bottom',
  onKeyDown,
  maxSuggestions = 6,
  isDisabled,
  className,
  textAreaClassName,
  ...rest
}: MentionsProps) {
  const { t } = useKitI18n()
  const [inner, setInner] = useState(defaultValue)
  const text = value ?? inner
  const ref = useRef<HTMLTextAreaElement>(null)
  const [query, setQuery] = useState<{ start: number; q: string } | null>(null)
  const [active, setActive] = useState(0)
  const [dismissed, setDismissed] = useState(false)
  const id = useId()
  const listId = `${id}-list`

  const matches = useMemo(() => {
    if (!query) return []
    const q = query.q.toLowerCase()
    return options.filter((o) => o.label.toLowerCase().includes(q) || o.description?.toLowerCase().includes(q)).slice(0, maxSuggestions)
  }, [query, options, maxSuggestions])
  const open = Boolean(query) && !dismissed && matches.length > 0

  const update = (next: string) => {
    if (value === undefined) setInner(next)
    onChange?.(next)
    onMentionsChange?.(findMentions(next, options, trigger))
  }

  /** Look for "@query" right before the caret; it must start the text or follow whitespace. */
  const detect = (el: HTMLTextAreaElement) => {
    const caret = el.selectionStart ?? 0
    const before = el.value.slice(0, caret)
    const at = before.lastIndexOf(trigger)
    const q = at >= 0 ? before.slice(at + trigger.length) : ''
    const ok = at >= 0 && (at === 0 || /\s/.test(before[at - 1])) && !/[\n]/.test(q) && q.length <= 30 && !/\s{2}/.test(q)
    setQuery(ok ? { start: at, q } : null)
    if (!ok) setDismissed(false)
  }

  const insert = (o: MentionOption) => {
    const el = ref.current
    if (!el || !query) return
    const caret = el.selectionStart ?? text.length
    const next = `${text.slice(0, query.start)}${trigger}${o.label} ${text.slice(caret)}`
    update(next)
    setQuery(null)
    const pos = query.start + trigger.length + o.label.length + 1
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(pos, pos)
    })
  }

  const keyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Keys that confirm an IME word (Vietnamese, Japanese…) belong to the IME, not to the suggestions or the form.
    if (isComposing(e)) return
    if (open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        setActive((a) => (a + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length)
        return
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault()
        insert(matches[Math.min(active, matches.length - 1)])
        return
      }
      if (e.key === 'Escape') {
        e.preventDefault()
        setDismissed(true)
        return
      }
    }
    onKeyDown?.(e)
  }

  const activeId = open ? `${id}-opt-${matches[Math.min(active, matches.length - 1)]?.id}` : undefined

  return (
    <TextField {...rest} aria-label={label ? undefined : ariaLabel} value={text} onChange={update} isDisabled={isDisabled} className={`relative ${className ?? ''}`}>
      {label && <Label>{label}</Label>}
      <TextArea
        ref={ref}
        rows={rows}
        placeholder={placeholder}
        className={textAreaClassName}
        aria-autocomplete="list"
        aria-controls={open ? listId : undefined}
        aria-activedescendant={activeId}
        onKeyDown={keyDown}
        onKeyUp={(e) => !['ArrowDown', 'ArrowUp', 'Enter', 'Tab', 'Escape'].includes(e.key) && detect(e.currentTarget)}
        onClick={(e) => detect(e.currentTarget)}
        onInput={(e) => {
          setActive(0)
          detect(e.currentTarget)
        }}
        onBlur={() => setTimeout(() => setQuery(null), 120)}
      />
      {description && <Description>{description}</Description>}
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={t('common.suggestions')}
          className={`absolute inset-x-0 z-50 max-h-64 overflow-y-auto rounded-2xl border border-separator bg-overlay p-1 text-overlay-foreground shadow-overlay ${placement === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'}`}
        >
          {matches.map((o, i) => (
            <li
              key={o.id}
              id={`${id}-opt-${o.id}`}
              role="option"
              aria-selected={i === active}
              data-active={i === active || undefined}
              className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-sm data-active:bg-default"
              onMouseDown={(e) => {
                e.preventDefault()
                insert(o)
              }}
              onMouseEnter={() => setActive(i)}
            >
              {o.avatar}
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-medium">{o.label}</span>
                {o.description && <span className="truncate text-xs text-muted">{o.description}</span>}
              </span>
            </li>
          ))}
        </ul>
      )}
      <span className="sr-only" aria-live="polite">
        {open ? `${matches.length} suggestion${matches.length === 1 ? '' : 's'}` : ''}
      </span>
    </TextField>
  )
}
