'use client'

import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Button, Dropdown, Label, Popover, SearchField, ToggleButton } from '@heroui/react'
import { Clock, FaceSmile } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'
import { NumberValue } from '../number-value/component'
import { emojiGroups, withTone, type EmojiGroup, type EmojiItem, type SkinTone } from './emojis'

export { emojiGroups, withTone, type EmojiGroup, type EmojiGroupId, type EmojiItem, type SkinTone } from './emojis'

/** One glyph per group for its tab. */
const GROUP_ICON: Record<string, string> = { smileys: '😀', people: '👋', nature: '🐻', food: '🍔', travel: '🚗', activities: '⚽', objects: '💡', symbols: '🔣', flags: '🏳️' }
const TONE_SAMPLE = '✋'
const TONES: SkinTone[] = [0, 1, 2, 3, 4, 5]

function readRecent(key: string | false): string[] {
  if (!key || typeof localStorage === 'undefined') return []
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

export interface EmojiPickerProps extends DomProps {
  /** Called with the emoji (in the chosen skin tone) and its entry. */
  onSelect: (emoji: string, item: EmojiItem) => void
  /** Your own emoji: other names and keywords (another language), a smaller set, custom groups. Default: the built-in set. */
  groups?: EmojiGroup[]
  /** Group names for your own `groups` ids; built-in ids use the kit's words. */
  groupLabels?: Record<string, string>
  /** Keep recent picks in localStorage under this key (shared by every picker that uses it); `false` keeps none. */
  recentKey?: string | false
  maxRecent?: number
  /** Skin tone for emoji that take one (0 default … 5 dark); controlled or not. */
  skinTone?: SkinTone
  defaultSkinTone?: SkinTone
  onSkinToneChange?: (tone: SkinTone) => void
  /** Emoji per row. */
  columns?: number
  /** Focus the search field when the picker opens. */
  autoFocus?: boolean
  'aria-label'?: string
  className?: string
}

/**
 * Pick an emoji (HeroUI Pro Emoji Picker, Slack / GitHub pickers): search by name or keyword, tabs that jump to a
 * group, recently used first, skin tones, and a preview of the emoji under the pointer or focus. The grid is one tab
 * stop; arrow keys move, Home / End jump, Enter picks. ~1,850 emoji up to Unicode 14, no network or font needed.
 */
export function EmojiPicker({ onSelect, groups: groupsIn, groupLabels, recentKey = 'kit-emoji-recent', maxRecent = 24, skinTone, defaultSkinTone = 0, onSkinToneChange, columns = 8, autoFocus, 'aria-label': ariaLabel, className, style, ...rest }: EmojiPickerProps) {
  const { t } = useKitI18n()
  const groups = useMemo(() => groupsIn ?? emojiGroups(), [groupsIn])
  const [query, setQuery] = useState('')
  const [toneState, setToneState] = useState<SkinTone>(defaultSkinTone)
  const tone = skinTone ?? toneState
  const setTone = (v: SkinTone) => {
    if (skinTone === undefined) setToneState(v)
    onSkinToneChange?.(v)
  }
  const [recent, setRecent] = useState<string[]>(() => readRecent(recentKey))
  const [active, setActive] = useState<string>(recent.length ? 'recent' : groups[0]?.id)
  const [focusIdx, setFocusIdx] = useState(0)
  const [preview, setPreview] = useState<EmojiItem | null>(null)
  const scroller = useRef<HTMLDivElement>(null)

  const label = (id: string) => groupLabels?.[id] ?? (id in GROUP_ICON || id === 'recent' ? t(`emoji.group.${id}` as 'emoji.group.smileys') : id)
  const byEmoji = useMemo(() => new Map(groups.flatMap((g) => g.emojis.map((e) => [e.emoji, e] as const))), [groups])

  // What the grid shows: search results, or recent + every group.
  const sections = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q) {
      const words = q.split(/\s+/)
      const hits = groups.flatMap((g) => g.emojis).filter((e) => words.every((w) => e.name.toLowerCase().includes(w) || e.keywords.some((k) => k.toLowerCase().startsWith(w))))
      // Best first: the name is the query, then a name word starts with it, then the rest in catalogue order.
      const rank = (e: EmojiItem) => {
        const name = e.name.toLowerCase()
        return name === q ? 0 : name.split(/[\s:-]+/).some((n) => n.startsWith(words[0])) ? 1 : 2
      }
      return [{ id: 'results', emojis: hits.map((e, i) => ({ e, i, r: rank(e) })).sort((a, b) => a.r - b.r || a.i - b.i).map((x) => x.e) }]
    }
    const rec = recent.map((e) => byEmoji.get(e)).filter((e): e is EmojiItem => Boolean(e))
    return [...(rec.length ? [{ id: 'recent', emojis: rec }] : []), ...groups]
  }, [query, groups, recent, byEmoji])
  const flat = useMemo(() => sections.flatMap((s) => s.emojis.map((e) => ({ e, section: s.id }))), [sections])

  const pick = (e: EmojiItem) => {
    const out = withTone(e, tone)
    onSelect(out, e)
    if (!recentKey) return
    const next = [e.emoji, ...recent.filter((x) => x !== e.emoji)].slice(0, maxRecent)
    setRecent(next)
    try {
      localStorage.setItem(recentKey, JSON.stringify(next))
    } catch {
      /* private mode or full storage: recents just are not kept */
    }
  }

  const jump = (id: string) => {
    setQuery('')
    setActive(id)
    requestAnimationFrame(() => scroller.current?.querySelector<HTMLElement>(`[data-section="${id}"]`)?.scrollIntoView({ block: 'start' }))
  }
  // The tab of the group at the top of the scrolled grid lights up.
  const onScroll = () => {
    const box = scroller.current
    if (!box || query) return
    const top = box.getBoundingClientRect().top
    let current = sections[0]?.id
    box.querySelectorAll<HTMLElement>('[data-section]').forEach((el) => {
      if (el.getBoundingClientRect().top - top <= 8) current = el.dataset.section!
    })
    if (current && current !== active) setActive(current)
  }

  const focusAt = (i: number) => {
    const n = Math.max(0, Math.min(flat.length - 1, i))
    setFocusIdx(n)
    scroller.current?.querySelector<HTMLButtonElement>(`[data-index="${n}"]`)?.focus()
  }
  const onGridKey = (ev: KeyboardEvent) => {
    const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns }
    const rtl = getComputedStyle(ev.currentTarget).direction === 'rtl'
    if (ev.key in moves) {
      ev.preventDefault()
      const d = moves[ev.key] * (rtl && Math.abs(moves[ev.key]) === 1 ? -1 : 1)
      focusAt(focusIdx + d)
    } else if (ev.key === 'Home') {
      ev.preventDefault()
      focusAt(0)
    } else if (ev.key === 'End') {
      ev.preventDefault()
      focusAt(flat.length - 1)
    }
  }

  let index = -1
  const shown = preview ?? flat[focusIdx]?.e ?? null
  return (
    <div {...rest} role="group" aria-label={ariaLabel ?? t('emoji.picker')} style={style} className={['flex w-[min(22rem,calc(100vw-2rem))] flex-col', className].filter(Boolean).join(' ')}>
      <div className="flex flex-col gap-2 p-2 pb-1">
        <SearchField aria-label={t('emoji.search')} value={query} onChange={(q) => { setQuery(q); setFocusIdx(0) }} autoFocus={autoFocus}>
          <SearchField.Group>
            <SearchField.SearchIcon />
            <SearchField.Input placeholder={t('emoji.search')} />
            <SearchField.ClearButton />
          </SearchField.Group>
        </SearchField>
        <div role="toolbar" aria-label={t('emoji.groups')} className="flex justify-between gap-0.5">
          {[...(recent.length ? ['recent'] : []), ...groups.map((g) => g.id)].map((id) => (
            <button
              key={id}
              type="button"
              aria-label={label(id)}
              title={label(id)}
              aria-pressed={!query && active === id}
              onClick={() => jump(id)}
              className="flex size-8 items-center justify-center rounded-lg text-base text-muted outline-none transition-colors hover:bg-default focus-visible:ring-2 focus-visible:ring-focus aria-pressed:bg-default aria-pressed:text-foreground motion-reduce:transition-none"
            >
              {id === 'recent' ? <Clock className="size-4" /> : (GROUP_ICON[id] ?? id.slice(0, 1).toUpperCase())}
            </button>
          ))}
        </div>
      </div>
      <div ref={scroller} onScroll={onScroll} onKeyDown={onGridKey} className="h-64 overflow-y-auto overscroll-contain px-2" onMouseLeave={() => setPreview(null)}>
        {flat.length === 0 && <p className="px-2 py-8 text-center text-sm text-muted">{t('emoji.noMatch', { query: query.trim() })}</p>}
        {sections.map((s) =>
          s.emojis.length === 0 ? null : (
            <section key={s.id} data-section={s.id} aria-label={s.id === 'results' ? t('emoji.results') : label(s.id)} className="[content-visibility:auto] [contain-intrinsic-size:auto_12rem]">
              <h4 className="sticky top-0 z-10 bg-overlay px-1 py-1.5 text-xs font-medium text-muted">{s.id === 'results' ? t('emoji.results') : label(s.id)}</h4>
              <div className="grid" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
                {s.emojis.map((e) => {
                  index += 1
                  const i = index
                  const glyph = withTone(e, tone)
                  return (
                    <button
                      key={`${s.id}-${e.emoji}`}
                      type="button"
                      data-index={i}
                      tabIndex={i === focusIdx ? 0 : -1}
                      aria-label={e.name}
                      onClick={() => pick(e)}
                      onFocus={() => setFocusIdx(i)}
                      onMouseEnter={() => setPreview(e)}
                      className="flex aspect-square items-center justify-center rounded-lg text-[1.375rem] leading-none outline-none transition-transform hover:bg-default focus-visible:bg-default focus-visible:ring-2 focus-visible:ring-focus active:scale-90 motion-reduce:transition-none"
                    >
                      {glyph}
                    </button>
                  )
                })}
              </div>
            </section>
          ),
        )}
      </div>
      <div className="flex items-center gap-2 border-t border-separator px-3 py-2">
        <span className="text-2xl leading-none" aria-hidden>
          {shown ? withTone(shown, tone) : ' '}
        </span>
        <span className="min-w-0 flex-1 truncate text-xs text-muted">{shown?.name}</span>
        <Dropdown>
          <Button isIconOnly size="sm" variant="ghost" aria-label={t('emoji.skinTone')}>
            <span className="text-base leading-none" aria-hidden>
              {withTone({ emoji: TONE_SAMPLE, name: '', keywords: [], tones: true }, tone)}
            </span>
          </Button>
          <Dropdown.Popover placement="top end">
            <Dropdown.Menu aria-label={t('emoji.skinTone')} selectionMode="single" selectedKeys={new Set([String(tone)])} onSelectionChange={(k) => k !== 'all' && k.size && setTone(Number([...k][0]) as SkinTone)}>
              {TONES.map((v) => (
                <Dropdown.Item key={v} id={String(v)} textValue={t(`emoji.tone.${v}` as 'emoji.tone.0')}>
                  <span className="text-base leading-none" aria-hidden>
                    {withTone({ emoji: TONE_SAMPLE, name: '', keywords: [], tones: true }, v)}
                  </span>
                  <Label>{t(`emoji.tone.${v}` as 'emoji.tone.0')}</Label>
                  <Dropdown.ItemIndicator />
                </Dropdown.Item>
              ))}
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      </div>
    </div>
  )
}

export interface EmojiButtonProps extends Omit<EmojiPickerProps, 'autoFocus' | 'aria-label'> {
  /** Name of the button; default "Add emoji". */
  'aria-label'?: string
  /** The button's content; default a smiley icon. */
  children?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  variant?: 'ghost' | 'tertiary' | 'secondary'
  placement?: 'top' | 'bottom' | 'top start' | 'top end' | 'bottom start' | 'bottom end'
  /** Keep the picker open after a pick (several reactions in a row); by default it closes. */
  keepOpen?: boolean
  isDisabled?: boolean
}

/** A button that opens the EmojiPicker in a popover and closes it after a pick: the emoji button of a composer or a reaction bar. */
export function EmojiButton({ 'aria-label': ariaLabel, children, size = 'sm', variant = 'ghost', placement = 'top start', keepOpen, isDisabled, onSelect, ...picker }: EmojiButtonProps) {
  const { t } = useKitI18n()
  const [open, setOpen] = useState(false)
  return (
    <Popover isOpen={open} onOpenChange={setOpen}>
      <Button isIconOnly={!children} size={size} variant={variant} aria-label={ariaLabel ?? t('emoji.add')} isDisabled={isDisabled}>
        {children ?? <FaceSmile />}
      </Button>
      <Popover.Content placement={placement} className="max-w-none">
        <Popover.Dialog aria-label={t('emoji.picker')} className="p-0">
          <EmojiPicker
            {...picker}
            autoFocus
            onSelect={(e, item) => {
              onSelect(e, item)
              if (!keepOpen) setOpen(false)
            }}
          />
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  )
}

export interface ReactionButtonProps extends DomProps {
  emoji: string
  /** People who reacted with it, the user included. */
  count: number
  /** The user reacted with it. */
  isSelected?: boolean
  defaultSelected?: boolean
  onChange?: (selected: boolean) => void
  /** Shows the count, cannot be pressed (an archived thread, no permission). */
  isReadOnly?: boolean
  isDisabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  /** Who reacted, shown as the button's tooltip ("Linh, Duc and you"). */
  who?: string
  className?: string
}

const REACTION_SIZE = { sm: 'h-6 gap-1 px-2 text-xs', md: 'h-7 gap-1.5 px-2.5 text-sm', lg: 'h-9 gap-1.5 px-3 text-base' }

/**
 * One emoji reaction with its count (HeroUI Pro Emoji Reaction Button, Slack / GitHub reactions): a toggle that turns
 * accent when you reacted, with a count that rolls when it changes. Screen readers hear "👍 3, including you".
 */
export function ReactionButton({ emoji, count, isSelected, defaultSelected, onChange, isReadOnly, isDisabled, size = 'sm', who, className, ...rest }: ReactionButtonProps) {
  const { t } = useKitI18n()
  const [own, setOwn] = useState(Boolean(defaultSelected))
  const on = isSelected ?? own
  return (
    <ToggleButton
      {...rest}
      size="sm"
      isSelected={on}
      onChange={(v) => {
        if (isReadOnly) return
        if (isSelected === undefined) setOwn(v)
        onChange?.(v)
      }}
      isDisabled={isDisabled}
      aria-label={`${emoji} ${count}${on ? t('reaction.includingYou') : ''}`}
      // Read-only keeps the count visible and focusable but does nothing on press.
      aria-disabled={isReadOnly || undefined}
      className={[
        'min-w-0 rounded-full border tabular-nums',
        REACTION_SIZE[size],
        on ? 'border-accent bg-accent-soft text-accent-soft-foreground' : 'border-transparent',
        isReadOnly ? 'cursor-default data-[pressed=true]:scale-100' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span aria-hidden title={who}>
        {emoji}
      </span>
      <NumberValue value={count} aria-hidden className={on ? 'text-accent' : ''} />
    </ToggleButton>
  )
}

export interface ReactionBarProps extends DomProps {
  reactions: { emoji: string; count: number; mine?: boolean; who?: string }[]
  /** Toggle the user's reaction; also gets the emoji picked from the + button. Leave out for read-only reactions. */
  onReact?: (emoji: string) => void
  /** The + button with the full picker; default on when `onReact` is set. */
  picker?: boolean
  size?: 'sm' | 'md' | 'lg'
  'aria-label'?: string
  className?: string
}

/** The reactions under a message, comment or incident update, and a + button that opens the full EmojiPicker. */
export function ReactionBar({ reactions, onReact, picker, size = 'sm', 'aria-label': ariaLabel, className, ...rest }: ReactionBarProps) {
  const { t } = useKitI18n()
  return (
    <div {...rest} role="group" aria-label={ariaLabel ?? t('chat.reactions')} className={['flex flex-wrap items-center gap-1', className].filter(Boolean).join(' ')}>
      {reactions.map((r) => (
        <ReactionButton key={r.emoji} emoji={r.emoji} count={r.count} isSelected={Boolean(r.mine)} who={r.who} size={size} isReadOnly={!onReact} onChange={() => onReact?.(r.emoji)} />
      ))}
      {onReact && (picker ?? true) && <EmojiButton size="sm" variant="ghost" placement="top start" aria-label={t('emoji.addReaction')} onSelect={(e) => onReact(e)} />}
    </div>
  )
}
