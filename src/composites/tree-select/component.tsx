'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { Button, Chip, SearchField } from '@heroui/react'
import { PickerField } from '../_field/picker-field'
import { Tree, type TreeNode } from '../tree/component'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface TreeSelectProps extends DomProps {
  items: TreeNode[]
  label?: ReactNode
  'aria-label'?: string
  placeholder?: string
  /** single: pick one node · multiple: check leaves (parents check all their children). */
  selectionMode?: 'single' | 'multiple'
  /** Selected ids; leaf ids in multiple mode. */
  value?: string[]
  defaultValue?: string[]
  onChange?: (ids: string[]) => void
  showSearch?: boolean
  /** How many chips the trigger shows before "+N" (multiple mode). */
  maxTagCount?: number
  description?: ReactNode
  isDisabled?: boolean
  fullWidth?: boolean
  className?: string
}

const textOf = (n: TreeNode) => n.textValue ?? (typeof n.label === 'string' ? n.label : n.id)
const leaves = (n: TreeNode): string[] => (n.children?.length ? n.children.flatMap(leaves) : [n.id])

/** Keep nodes whose text matches, plus their ancestors, so the hierarchy stays readable. */
function filterTree(items: TreeNode[], q: string): TreeNode[] {
  return items.flatMap((n) => {
    const kids = n.children ? filterTree(n.children, q) : []
    if (textOf(n).toLowerCase().includes(q) || kids.length) return [{ ...n, children: textOf(n).toLowerCase().includes(q) ? n.children : kids }]
    return []
  })
}

/** Selected leaves summarised AntD SHOW_PARENT style: a fully checked parent shows as one tag. */
function summarise(items: TreeNode[], selected: Set<string>): TreeNode[] {
  return items.flatMap((n) => {
    if (!n.children?.length) return selected.has(n.id) ? [n] : []
    const ls = leaves(n)
    if (ls.every((l) => selected.has(l))) return [n]
    return summarise(n.children, selected)
  })
}

/** Ids of every node that has one of `ids` somewhere below it. */
function ancestors(items: TreeNode[], ids: Set<string>): string[] {
  return items.flatMap((n) => {
    if (!n.children?.length) return []
    const below = ancestors(n.children, ids)
    const hit = below.length > 0 || n.children.some((c) => ids.has(c.id))
    return hit ? [n.id, ...below] : []
  })
}

function allIds(items: TreeNode[]): string[] {
  return items.flatMap((n) => [n.id, ...(n.children ? allIds(n.children) : [])])
}

function find(items: TreeNode[], id: string): TreeNode | undefined {
  for (const n of items) {
    if (n.id === id) return n
    const f = n.children && find(n.children, id)
    if (f) return f
  }
}

/**
 * Select from a tree in a dropdown (AntD TreeSelect): one node, or checkable leaves summarised as chips.
 * The dropdown is the kit's keyboard-navigable Tree, with optional search that keeps matching branches.
 */
export function TreeSelect({
  items,
  label,
  'aria-label': ariaLabel,
  placeholder,
  selectionMode = 'single',
  value,
  defaultValue,
  onChange,
  showSearch,
  maxTagCount = 2,
  description,
  isDisabled,
  fullWidth,
  className,
  ...rest
}: TreeSelectProps) {
  const { t } = useKitI18n()
  const [inner, setInner] = useState<string[]>(defaultValue ?? [])
  const ids = value ?? inner
  const selected = useMemo(() => new Set(ids), [ids])
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const shown = useMemo(() => (q ? filterTree(items, q) : items), [items, q])

  const set = (next: string[]) => {
    if (value === undefined) setInner(next)
    onChange?.(next)
  }

  const multiple = selectionMode === 'multiple'
  const tags = multiple ? summarise(items, selected) : ids.map((id) => find(items, id)).filter((n): n is TreeNode => Boolean(n))
  const text = tags.map(textOf).join(', ')

  const content = (
    <div className="flex w-72 flex-col">
      {showSearch && (
        <div className="border-b border-separator p-2">
          <SearchField aria-label={t('common.search')} value={query} onChange={setQuery}>
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input placeholder={t('common.searchEllipsis')} />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
        </div>
      )}
      <div className="max-h-72 overflow-y-auto p-1.5">
        {shown.length ? (
          <Tree
            key={q /* re-expand when the filter changes */}
            aria-label={typeof label === 'string' ? label : ariaLabel ?? t('common.options')}
            items={shown}
            selectionMode={selectionMode}
            selectedKeys={selected}
            defaultExpandedKeys={q ? allIds(shown) : ids.length ? ancestors(items, selected) : items.map((n) => n.id)}
            onSelectionChange={(keys) => {
              if (multiple) set([...keys])
              else {
                set([...keys].slice(-1))
                setOpen(false)
              }
            }}
          />
        ) : (
          <p className="px-3 py-6 text-center text-sm text-muted">{t('common.noMatches')}</p>
        )}
      </div>
      {multiple && (
        <div className="flex items-center justify-between border-t border-separator px-3 py-2 text-xs text-muted">
          <span>{t('common.selected', { count: ids.length })}</span>
          {ids.length > 0 && (
            <Button size="sm" variant="ghost" className="h-6 px-2 text-xs" onPress={() => set([])}>
              {t('common.clear')}
            </Button>
          )}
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
        if (o) setQuery('')
      }}
      isDisabled={isDisabled}
      description={description}
      fullWidth={fullWidth}
      className={className}
      content={content}
    >
      {multiple ? (
        <span className="flex flex-wrap items-center gap-1">
          {tags.slice(0, maxTagCount).map((t) => (
            <Chip key={t.id} size="sm" variant="soft">
              {textOf(t)}
            </Chip>
          ))}
          {tags.length > maxTagCount && (
            <Chip size="sm" variant="secondary">
              +{tags.length - maxTagCount}
            </Chip>
          )}
        </span>
      ) : undefined}
    </PickerField>
  )
}
