'use client'

import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { ListBox, SearchField } from '@heroui/react'
import { ChevronRight } from '@gravity-ui/icons'
import { PickerField } from '../_field/picker-field'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface CascaderOption {
  value: string
  label: string
  children?: CascaderOption[]
  disabled?: boolean
}

export interface CascaderProps extends DomProps {
  options: CascaderOption[]
  label?: ReactNode
  'aria-label'?: string
  placeholder?: string
  /** Selected path of values, root first. */
  value?: string[]
  defaultValue?: string[]
  onChange?: (path: string[], options: CascaderOption[]) => void
  /** Allow choosing a parent, not only a leaf. */
  changeOnSelect?: boolean
  /** Open the next column on click (default) or on hover. */
  expandTrigger?: 'click' | 'hover'
  /** Search every path by text. */
  showSearch?: boolean
  separator?: string
  description?: ReactNode
  isDisabled?: boolean
  fullWidth?: boolean
  className?: string
}

/** Every root-to-node path, for search and for resolving a value path to its options. */
function paths(options: CascaderOption[], leavesOnly: boolean): CascaderOption[][] {
  const out: CascaderOption[][] = []
  const walk = (list: CascaderOption[], trail: CascaderOption[]) =>
    list.forEach((o) => {
      const p = [...trail, o]
      if (!o.children?.length || !leavesOnly) out.push(p)
      if (o.children?.length) walk(o.children, p)
    })
  walk(options, [])
  return out
}

function resolve(options: CascaderOption[], path: string[]): CascaderOption[] {
  const out: CascaderOption[] = []
  let list: CascaderOption[] | undefined = options
  for (const v of path) {
    const o: CascaderOption | undefined = list?.find((x) => x.value === v)
    if (!o) break
    out.push(o)
    list = o.children
  }
  return out
}

/**
 * Pick a value from a hierarchy in cascading columns (AntD Cascader): country → region → city,
 * category → product. Arrow keys move inside a column, → / ← move between columns, search finds any path.
 */
export function Cascader({
  options,
  label,
  'aria-label': ariaLabel,
  placeholder,
  value,
  defaultValue,
  onChange,
  changeOnSelect,
  expandTrigger = 'click',
  showSearch,
  separator = ' / ',
  description,
  isDisabled,
  fullWidth,
  className,
  ...rest
}: CascaderProps) {
  const { t } = useKitI18n()
  const [inner, setInner] = useState<string[]>(defaultValue ?? [])
  const committed = value ?? inner
  const [open, setOpen] = useState(false)
  // The path being browsed while the popover is open.
  const [active, setActive] = useState<string[]>(committed)
  const [query, setQuery] = useState('')
  const cols = useRef<(HTMLDivElement | null)[]>([])

  const committedOpts = resolve(options, committed)
  const text = committedOpts.map((o) => o.label).join(separator)

  const commit = (path: CascaderOption[]) => {
    const vals = path.map((o) => o.value)
    if (value === undefined) setInner(vals)
    onChange?.(vals, path)
    setOpen(false)
  }

  const activeOpts = resolve(options, active)
  const columns: CascaderOption[][] = [options, ...activeOpts.filter((o) => o.children?.length).map((o) => o.children!)]

  const choose = (level: number, opt: CascaderOption, viaHover = false) => {
    const next = [...activeOpts.slice(0, level), opt]
    setActive(next.map((o) => o.value))
    if (viaHover) return
    if (!opt.children?.length) commit(next)
    else if (changeOnSelect) {
      const vals = next.map((o) => o.value)
      if (value === undefined) setInner(vals)
      onChange?.(vals, next)
    }
  }

  const focusColumn = (i: number) => {
    const col = cols.current[i]
    const target = col?.querySelector<HTMLElement>('[data-selected="true"]') ?? col?.querySelector<HTMLElement>('[role="option"]:not([aria-disabled="true"])')
    target?.focus()
  }

  const onColumnKey = (e: KeyboardEvent, level: number) => {
    const rtl = document.dir === 'rtl'
    const fwd = rtl ? 'ArrowLeft' : 'ArrowRight'
    const back = rtl ? 'ArrowRight' : 'ArrowLeft'
    if (e.key === fwd) {
      const opt = activeOpts[level]
      if (opt?.children?.length) {
        e.preventDefault()
        requestAnimationFrame(() => focusColumn(level + 1))
      }
    } else if (e.key === back && level > 0) {
      e.preventDefault()
      focusColumn(level - 1)
    }
  }

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return paths(options, !changeOnSelect)
      .filter((p) => !p.some((o) => o.disabled) && p.map((o) => o.label).join(' ').toLowerCase().includes(q))
      .slice(0, 50)
  }, [query, options, changeOnSelect])

  const content = (
    <div className="flex flex-col">
      {showSearch && (
        <div className="border-b border-separator p-2">
          <SearchField aria-label={t('cascader.search')} value={query} onChange={setQuery}>
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input placeholder={t('common.searchEllipsis')} />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
        </div>
      )}
      {query.trim() ? (
        results.length ? (
          <ListBox
            aria-label={t('cascader.matching')}
            className="max-h-72 min-w-64 overflow-y-auto p-1"
            onAction={(k) => {
              const p = results.find((r) => r.map((o) => o.value).join('\u0000') === String(k))
              if (p) {
                setQuery('')
                commit(p)
              }
            }}
          >
            {results.map((p) => {
              const key = p.map((o) => o.value).join('\u0000')
              const label = p.map((o) => o.label).join(separator)
              return (
                <ListBox.Item key={key} id={key} textValue={label} className="text-sm">
                  {label}
                </ListBox.Item>
              )
            })}
          </ListBox>
        ) : (
          <p className="min-w-64 px-4 py-6 text-center text-sm text-muted">{t('common.noMatches')}</p>
        )
      ) : (
        <div className="flex max-w-[calc(100vw-2rem)] overflow-x-auto">
          {columns.map((col, level) => (
            <div
              key={level}
              ref={(el) => {
                cols.current[level] = el
              }}
              className="max-h-72 w-44 shrink-0 overflow-y-auto border-separator p-1 not-last:border-e"
              onKeyDown={(e) => onColumnKey(e, level)}
            >
              <ListBox
                aria-label={level === 0 ? t('cascader.level1') : t('cascader.levelOf', { name: activeOpts[level - 1]?.label ?? '' })}
                selectionMode="single"
                disallowEmptySelection
                selectedKeys={activeOpts[level] ? [activeOpts[level].value] : []}
                disabledKeys={col.filter((o) => o.disabled).map((o) => o.value)}
                // Selection, not onAction: in toggle mode React Aria turns a press into an action while
                // nothing is selected, which is exactly the state of a freshly opened column.
                onSelectionChange={(keys) => {
                  const k = keys === 'all' ? undefined : [...keys][0]
                  const opt = col.find((o) => o.value === String(k))
                  if (opt) choose(level, opt)
                }}
              >
                {col.map((o) => (
                  <ListBox.Item
                    key={o.value}
                    id={o.value}
                    textValue={o.label}
                    className="text-sm data-[selected=true]:bg-accent-soft data-[selected=true]:font-medium data-[selected=true]:text-accent-soft-foreground"
                    onHoverStart={expandTrigger === 'hover' && o.children?.length ? () => choose(level, o, true) : undefined}
                  >
                    <span className="flex-1 truncate">{o.label}</span>
                    {o.children?.length ? <ChevronRight className="size-3.5 shrink-0 text-muted rtl:-scale-x-100" aria-hidden /> : null}
                  </ListBox.Item>
                ))}
              </ListBox>
            </div>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <PickerField {...rest}
      label={label}
      aria-label={ariaLabel}
      placeholder={placeholder ?? t('common.select')}
      valueText={text}
      isOpen={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (o) {
          setActive(committed)
          setQuery('')
          requestAnimationFrame(() => focusColumn(Math.max(0, committed.length - 1)))
        }
      }}
      isDisabled={isDisabled}
      description={description}
      fullWidth={fullWidth}
      className={className}
      contentClassName="w-max"
      content={content}
    />
  )
}
