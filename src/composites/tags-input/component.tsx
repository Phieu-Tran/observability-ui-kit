'use client'

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Label, Tag, TagGroup } from '@heroui/react'
import { tv } from 'tailwind-variants'
import { isComposing, type DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

const field = tv({
  slots: {
    box: 'relative flex min-h-10 flex-wrap items-center gap-1.5 rounded-field border bg-field px-2 py-1.5 text-sm text-field-foreground shadow-field transition-colors focus-within:ring-2 focus-within:ring-focus',
    input: 'min-w-24 flex-1 bg-transparent px-1 py-0.5 outline-none placeholder:text-field-placeholder disabled:cursor-not-allowed',
  },
  variants: {
    invalid: { true: { box: 'border-danger' }, false: { box: 'border-transparent' } },
    disabled: { true: { box: 'opacity-50' } },
  },
})

export interface TagsInputProps extends DomProps {
  value?: string[]
  defaultValue?: string[]
  onChange?: (tags: string[]) => void
  label?: ReactNode
  'aria-label'?: string
  description?: ReactNode
  errorMessage?: ReactNode
  isInvalid?: boolean
  isDisabled?: boolean
  placeholder?: string
  /** Offered while typing; ↑ ↓ pick and Enter adds. */
  suggestions?: string[]
  /** Only tags from `suggestions` (a fixed vocabulary). */
  suggestionsOnly?: boolean
  /** Most tags allowed; the input disables at the limit. */
  maxTags?: number
  /** Keys that end a tag, besides Enter. Pasted text is split on them and on new lines. */
  separators?: string[]
  /** Clean a tag before it is added (trim and lower-case by default when `lowercase`). */
  lowercase?: boolean
  /** Return an error to refuse a tag ("Not an email address"); it shows under the field. */
  validate?: (tag: string) => string | true | undefined
  /** Keep duplicates (case-insensitive) out. Default true. */
  unique?: boolean
  name?: string
  className?: string
}

/** Type a word and press Enter or a comma to make it a tag; Backspace removes the last one (Mantine TagsInput, AntD Select mode="tags"). */
export function TagsInput({
  value,
  defaultValue = [],
  onChange,
  label,
  'aria-label': ariaLabel,
  description,
  errorMessage,
  isInvalid,
  isDisabled,
  placeholder,
  suggestions = [],
  suggestionsOnly,
  maxTags,
  separators = [','],
  lowercase,
  validate,
  unique = true,
  name,
  className,
  ...rest
}: TagsInputProps) {
  const { t } = useKitI18n()
  const [own, setOwn] = useState(defaultValue)
  const tags = value ?? own
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [active, setActive] = useState(0)
  const [focused, setFocused] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const labelId = useId()
  const descId = useId()
  const listId = useId()
  const full = maxTags !== undefined && tags.length >= maxTags
  const s = field({ invalid: Boolean(isInvalid || error), disabled: Boolean(isDisabled) })

  const set = (next: string[]) => {
    if (value === undefined) setOwn(next)
    onChange?.(next)
  }
  const has = (tag: string) => tags.some((x) => x.toLowerCase() === tag.toLowerCase())
  const matches = text.trim() ? suggestions.filter((sug) => sug.toLowerCase().includes(text.trim().toLowerCase()) && !has(sug)).slice(0, 8) : []

  /** Adds what it can from a list of raw entries; returns whether anything was added. */
  const add = (raw: string[]) => {
    const next = [...tags]
    for (const r of raw) {
      let tag = r.trim()
      if (lowercase) tag = tag.toLowerCase()
      if (!tag) continue
      if (maxTags !== undefined && next.length >= maxTags) {
        setError(t('tags.max', { max: maxTags }))
        break
      }
      if (unique && next.some((x) => x.toLowerCase() === tag.toLowerCase())) {
        setError(t('tags.duplicate', { tag }))
        continue
      }
      if (suggestionsOnly) {
        const known = suggestions.find((sug) => sug.toLowerCase() === tag.toLowerCase())
        if (!known) {
          setError(t('tags.notAllowed', { tag }))
          continue
        }
        tag = known
      }
      const v = validate?.(tag)
      if (typeof v === 'string') {
        setError(v)
        continue
      }
      next.push(tag)
    }
    if (next.length !== tags.length) {
      set(next)
      return true
    }
    return false
  }

  const commit = (raw: string) => {
    if (add([raw])) {
      setText('')
      setError(null)
      setActive(0)
    }
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (isComposing(e)) return
    if (e.key === 'ArrowDown' && matches.length) {
      e.preventDefault()
      setActive((a) => (a + 1) % matches.length)
    } else if (e.key === 'ArrowUp' && matches.length) {
      e.preventDefault()
      setActive((a) => (a - 1 + matches.length) % matches.length)
    } else if (e.key === 'Enter') {
      if (!text.trim() && !matches.length) return
      e.preventDefault()
      commit(matches.length && (suggestionsOnly || matches[active]?.toLowerCase().startsWith(text.trim().toLowerCase())) ? matches[active] : text)
    } else if (separators.includes(e.key)) {
      e.preventDefault()
      commit(text)
    } else if (e.key === 'Backspace' && !text && tags.length) {
      e.preventDefault()
      set(tags.slice(0, -1))
    } else if (e.key === 'Escape') setText('')
  }

  const describedBy = [description && descId, (error || (isInvalid && errorMessage)) && `${descId}-err`].filter(Boolean).join(' ') || undefined

  return (
    <div {...rest} className={`relative flex w-full flex-col gap-1.5 ${className ?? ''}`}>
      {label && (
        <Label id={labelId} onClick={() => input.current?.focus()}>
          {label}
        </Label>
      )}
      <div className={s.box()} onClick={(e) => e.target === e.currentTarget && input.current?.focus()}>
        {tags.length > 0 && (
          <TagGroup
            aria-label={typeof label === 'string' ? label : (ariaLabel ?? t('tags.label'))}
            size="sm"
            disabledKeys={isDisabled ? tags.map((_, i) => String(i)) : undefined}
            onRemove={(keys) => {
              set(tags.filter((_, i) => !keys.has(String(i))))
              input.current?.focus()
            }}
            className="contents"
          >
            <TagGroup.List className="flex flex-wrap gap-1.5">
              {tags.map((tag, i) => (
                <Tag key={`${tag}-${i}`} id={String(i)} textValue={tag}>
                  {tag}
                </Tag>
              ))}
            </TagGroup.List>
          </TagGroup>
        )}
        <input
          ref={input}
          className={s.input()}
          value={text}
          disabled={isDisabled || full}
          placeholder={full ? t('tags.full') : (placeholder ?? t('tags.placeholder'))}
          aria-labelledby={label ? labelId : undefined}
          aria-label={label ? undefined : (ariaLabel ?? t('tags.label'))}
          aria-describedby={describedBy}
          aria-invalid={isInvalid || Boolean(error) || undefined}
          role={suggestions.length ? 'combobox' : undefined}
          aria-expanded={suggestions.length ? matches.length > 0 && focused : undefined}
          aria-controls={matches.length ? listId : undefined}
          aria-autocomplete={suggestions.length ? 'list' : undefined}
          aria-activedescendant={matches.length && focused ? `${listId}-${active}` : undefined}
          onChange={(e) => {
            setText(e.target.value)
            setActive(0)
            if (error) setError(null)
          }}
          onKeyDown={onKeyDown}
          onPaste={(e) => {
            const data = e.clipboardData.getData('text')
            const parts = data.split(new RegExp(`[\\n${separators.map((x) => x.replace(/[-\\^$*+?.()|[\]{}]/g, '\\$&')).join('')}]`))
            if (parts.length > 1) {
              e.preventDefault()
              add(parts)
            }
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false)
            if (text.trim() && !suggestionsOnly) commit(text)
          }}
        />
        {name && <input type="hidden" name={name} value={tags.join(',')} />}
      </div>
      {focused && matches.length > 0 && (
        <ul id={listId} role="listbox" aria-label={t('tags.suggestions')} className="absolute inset-x-0 top-full z-20 mt-1 max-h-60 overflow-auto rounded-2xl bg-overlay p-1 text-sm text-overlay-foreground shadow-overlay">
          {matches.map((m, i) => (
            <li
              key={m}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={`cursor-pointer rounded-xl px-2.5 py-1.5 ${i === active ? 'bg-default' : ''}`}
              onMouseDown={(e) => {
                e.preventDefault()
                commit(m)
              }}
              onMouseEnter={() => setActive(i)}
            >
              {m}
            </li>
          ))}
        </ul>
      )}
      {description && !error && (
        <p id={descId} className="text-xs text-muted">
          {description}
        </p>
      )}
      {(error || (isInvalid && errorMessage)) && (
        <p id={`${descId}-err`} className="text-xs text-danger" role={error ? 'alert' : undefined}>
          {error ?? errorMessage}
        </p>
      )}
    </div>
  )
}
