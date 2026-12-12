'use client'

import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Button, Tag, TagGroup } from '@heroui/react'
import { Magnifier } from '@gravity-ui/icons'
import { isComposing, type DomProps } from '../../../composites/_dom/dom'
import { useKitI18n } from '../../../composites/_i18n/i18n'

export interface QueryField {
  key: string
  /** Known values offered after "key:". */
  values?: string[]
  description?: string
}

export interface QueryFilter {
  key: string
  value: string
  /** "-key:value" excludes. */
  negate?: boolean
}

export interface ParsedQuery {
  filters: QueryFilter[]
  /** Free text that is not a filter. */
  text: string
}

/** Split "service:checkout -level:debug timeout" into filters and free text. Quotes allow spaces: msg:"no route". */
export function parseQuery(q: string, fields: QueryField[]): ParsedQuery {
  const keys = new Set(fields.map((f) => f.key))
  const filters: QueryFilter[] = []
  const words: string[] = []
  for (const m of q.matchAll(/(-?)([\w.]+):("[^"]*"|\S+)|(\S+)/g)) {
    if (m[2] && keys.has(m[2])) filters.push({ key: m[2], value: m[3].replace(/^"|"$/g, ''), negate: m[1] === '-' })
    else words.push(m[0])
  }
  return { filters, text: words.join(' ') }
}

const toString = (p: ParsedQuery) =>
  [...p.filters.map((f) => `${f.negate ? '-' : ''}${f.key}:${/\s/.test(f.value) ? `"${f.value}"` : f.value}`), p.text].filter(Boolean).join(' ')

export interface QueryBarProps extends DomProps {
  fields: QueryField[]
  value?: string
  defaultValue?: string
  /** Called on Enter or the search button. */
  onSubmit?: (query: string, parsed: ParsedQuery) => void
  onChange?: (query: string) => void
  placeholder?: string
  'aria-label'?: string
  className?: string
}

/**
 * A search bar that understands filters (Datadog / Kibana / GitHub search): type "service:" to get values,
 * committed filters become removable tags, "-key:value" excludes, free text stays free text.
 */
export function QueryBar({ fields, value, defaultValue = '', onSubmit, onChange, placeholder, 'aria-label': ariaLabel, className, ...rest }: QueryBarProps) {
  const { t } = useKitI18n()
  const [inner, setInner] = useState(defaultValue)
  const query = value ?? inner
  const parsed = useMemo(() => parseQuery(query, fields), [query, fields])
  // The input edits the free text plus a filter being typed; committed filters live in the tags.
  const [draft, setDraft] = useState(parsed.text)
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const id = useId()

  const set = (p: ParsedQuery) => {
    const s = toString(p)
    if (value === undefined) setInner(s)
    onChange?.(s)
    return s
  }

  // Suggestions for the last word of the draft: field names, or values after "key:".
  const last = draft.split(/\s+/).pop() ?? ''
  const m = last.match(/^(-?)([\w.]+):(.*)$/)
  const suggestions = m
    ? (fields.find((f) => f.key === m[2])?.values ?? []).filter((v) => v.toLowerCase().startsWith(m[3].toLowerCase())).map((v) => ({ id: `${m[1]}${m[2]}:${v}`, label: v, hint: '' }))
    : fields.filter((f) => last && f.key.startsWith(last.replace(/^-/, ''))).map((f) => ({ id: `${last.startsWith('-') ? '-' : ''}${f.key}:`, label: `${f.key}:`, hint: f.description ?? '' }))
  const show = open && suggestions.length > 0

  const commitDraft = (text: string) => {
    const p = parseQuery(text, fields)
    const merged: ParsedQuery = { filters: [...parsed.filters, ...p.filters.filter((f) => !parsed.filters.some((x) => x.key === f.key && x.value === f.value))], text: p.text }
    setDraft(p.text)
    return set(merged)
  }

  const pick = (s: { id: string }) => {
    const words = draft.split(/\s+/)
    words[words.length - 1] = s.id
    const next = words.join(' ')
    if (s.id.endsWith(':')) {
      setDraft(next)
      setActive(0)
    } else commitDraft(next)
    requestAnimationFrame(() => input.current?.focus())
  }

  const submit = () => {
    const s = commitDraft(draft)
    setOpen(false)
    onSubmit?.(s, parseQuery(s, fields))
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (isComposing(e)) return
    if (show && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault()
      setActive((a) => (a + (e.key === 'ArrowDown' ? 1 : -1) + suggestions.length) % suggestions.length)
    } else if (show && e.key === 'Tab') {
      e.preventDefault()
      pick(suggestions[active])
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (show && suggestions[active] && m && !m[3]) pick(suggestions[active])
      else submit()
    } else if (e.key === 'Escape') setOpen(false)
    else if (e.key === 'Backspace' && !draft && parsed.filters.length) {
      // Backspace in an empty box removes the last filter.
      set({ ...parsed, filters: parsed.filters.slice(0, -1) })
    }
  }

  return (
    <div {...rest} className={`relative ${className ?? ''}`}>
      <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-field border border-[var(--field-border)] bg-field px-2 py-1 shadow-field focus-within:border-[var(--field-border-focus)] focus-within:ring-2 focus-within:ring-focus">
        <Magnifier className="ms-1 size-4 shrink-0 text-muted" aria-hidden />
        {parsed.filters.length > 0 && (
          <TagGroup aria-label={t('query.filters')} onRemove={(keys) => set({ ...parsed, filters: parsed.filters.filter((_, i) => !keys.has(String(i))) })}>
            <TagGroup.List className="flex flex-wrap gap-1">
              {parsed.filters.map((f, i) => (
                <Tag key={i} id={String(i)} textValue={`${f.negate ? 'not ' : ''}${f.key} ${f.value}`} className={f.negate ? 'line-through decoration-danger' : ''}>
                  <span className="text-muted">{f.negate ? '-' : ''}{f.key}:</span>
                  <span className="font-medium">{f.value}</span>
                  <Tag.RemoveButton aria-label={t('query.remove', { filter: `${f.key} ${f.value}` })} />
                </Tag>
              ))}
            </TagGroup.List>
          </TagGroup>
        )}
        <input
          ref={input}
          role="combobox"
          aria-label={ariaLabel ?? t('query.label')}
          aria-expanded={show}
          aria-controls={show ? `${id}-list` : undefined}
          aria-activedescendant={show ? `${id}-opt-${active}` : undefined}
          aria-autocomplete="list"
          value={draft}
          placeholder={parsed.filters.length ? '' : (placeholder ?? t('query.placeholder'))}
          onChange={(e) => {
            setDraft(e.target.value)
            setOpen(true)
            setActive(0)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKeyDown}
          className="min-w-40 flex-1 bg-transparent py-1 text-sm outline-none placeholder:text-field-placeholder"
        />
        <Button size="sm" onPress={submit}>
          {t('query.search')}
        </Button>
      </div>
      {show && (
        <ul id={`${id}-list`} role="listbox" aria-label={t('query.suggestions')} className="absolute inset-x-0 top-full z-50 mt-2 max-h-64 overflow-y-auto rounded-2xl border border-separator bg-overlay p-1 text-overlay-foreground shadow-overlay">
          {suggestions.map((s, i) => (
            <li
              key={s.id}
              id={`${id}-opt-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault()
                pick(s)
              }}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-1.5 text-sm ${i === active ? 'bg-default' : ''}`}
            >
              <span className="font-mono">{s.label}</span>
              <span className="truncate text-xs text-muted">{s.hint}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="sr-only" aria-live="polite">
        {show ? `${suggestions.length} suggestion${suggestions.length === 1 ? '' : 's'}` : ''}
      </p>
    </div>
  )
}
