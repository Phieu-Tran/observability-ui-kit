'use client'

import { useMemo, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Checkbox } from '@heroui/react'
import { ChevronRight } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'

export interface TreeNode {
  id: string
  label: ReactNode
  /** Plain text used for the accessible name when label is not a string. */
  textValue?: string
  icon?: ReactNode
  children?: TreeNode[]
  disabled?: boolean
}

export interface TreeProps extends DomProps {
  items: TreeNode[]
  'aria-label': string
  /** none: navigation tree · single: one active node · multiple: checkboxes with parent/child propagation. */
  selectionMode?: 'none' | 'single' | 'multiple'
  selectedKeys?: Set<string>
  defaultSelectedKeys?: Iterable<string>
  onSelectionChange?: (keys: Set<string>) => void
  defaultExpandedKeys?: Iterable<string>
  onAction?: (node: TreeNode) => void
  className?: string
}

const leaves = (n: TreeNode): string[] => (n.children?.length ? n.children.flatMap(leaves) : [n.id])
const textOf = (n: TreeNode) => n.textValue ?? (typeof n.label === 'string' ? n.label : n.id)

/** Hierarchical list with expand/collapse, keyboard navigation and tri-state checkboxes (AntD Tree). */
export function Tree({ items, 'aria-label': ariaLabel, selectionMode = 'none', selectedKeys, defaultSelectedKeys, onSelectionChange, defaultExpandedKeys, onAction, className, ...rest }: TreeProps) {
  const [expanded, setExpanded] = useState(() => new Set(defaultExpandedKeys))
  const [innerSel, setInnerSel] = useState(() => new Set(defaultSelectedKeys))
  const selected = selectedKeys ?? innerSel
  const [focusId, setFocusId] = useState<string>(items[0]?.id)

  const setSelected = (next: Set<string>) => {
    if (!selectedKeys) setInnerSel(next)
    onSelectionChange?.(next)
  }

  // Visible rows in order, for arrow-key navigation.
  const visible = useMemo(() => {
    const out: { node: TreeNode; level: number; parent?: string }[] = []
    const walk = (list: TreeNode[], level: number, parent?: string) =>
      list.forEach((n) => {
        out.push({ node: n, level, parent })
        if (n.children?.length && expanded.has(n.id)) walk(n.children, level + 1, n.id)
      })
    walk(items, 1)
    return out
  }, [items, expanded])
  // Row lookups by id and position stay O(1), so a branch with thousands of children renders in linear time.
  const rowOf = useMemo(() => new Map(visible.map((v, i) => [v.node.id, { ...v, index: i }])), [visible])

  const toggleExpand = (id: string, open?: boolean) =>
    setExpanded((e) => {
      const n = new Set(e)
      if (open ?? !n.has(id)) n.add(id)
      else n.delete(id)
      return n
    })

  const checkState = (n: TreeNode) => {
    const ls = leaves(n)
    const on = ls.filter((l) => selected.has(l)).length
    return { checked: on === ls.length && ls.length > 0, indeterminate: on > 0 && on < ls.length }
  }

  const toggleCheck = (n: TreeNode) => {
    const ls = leaves(n)
    const { checked } = checkState(n)
    const next = new Set(selected)
    ls.forEach((l) => (checked ? next.delete(l) : next.add(l)))
    setSelected(next)
  }

  const activate = (n: TreeNode) => {
    if (n.disabled) return
    if (selectionMode === 'multiple') toggleCheck(n)
    else if (selectionMode === 'single') setSelected(new Set([n.id]))
    onAction?.(n)
  }

  const focusRow = (id: string) => {
    setFocusId(id)
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-tree-id="${CSS.escape(id)}"]`)?.focus())
  }

  const onKeyDown = (e: KeyboardEvent, row: (typeof visible)[number] & { index: number }) => {
    const i = row.index
    const n = row.node
    const has = Boolean(n.children?.length)
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        if (visible[i + 1]) focusRow(visible[i + 1].node.id)
        break
      case 'ArrowUp':
        e.preventDefault()
        if (visible[i - 1]) focusRow(visible[i - 1].node.id)
        break
      case 'ArrowRight':
        e.preventDefault()
        if (has && !expanded.has(n.id)) toggleExpand(n.id, true)
        else if (has) focusRow(n.children![0].id)
        break
      case 'ArrowLeft':
        e.preventDefault()
        if (has && expanded.has(n.id)) toggleExpand(n.id, false)
        else if (row.parent) focusRow(row.parent)
        break
      case 'Home':
        e.preventDefault()
        focusRow(visible[0].node.id)
        break
      case 'End':
        e.preventDefault()
        focusRow(visible[visible.length - 1].node.id)
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        if (selectionMode === 'none' && has) toggleExpand(n.id)
        else activate(n)
    }
  }

  const render = (list: TreeNode[], level: number, parent?: string): ReactNode =>
    list.map((n) => {
      const has = Boolean(n.children?.length)
      const open = expanded.has(n.id)
      const row = rowOf.get(n.id)!
      const st = selectionMode === 'multiple' ? checkState(n) : { checked: false, indeterminate: false }
      const isSel = selectionMode === 'single' && selected.has(n.id)
      return (
        <li
          key={n.id}
          role="treeitem"
          aria-level={level}
          aria-expanded={has ? open : undefined}
          aria-selected={selectionMode === 'single' ? isSel : undefined}
          aria-checked={selectionMode === 'multiple' ? (st.indeterminate ? 'mixed' : st.checked) : undefined}
          aria-disabled={n.disabled || undefined}
          aria-label={textOf(n)}
          data-tree-id={n.id}
          tabIndex={focusId === n.id ? 0 : -1}
          onFocus={(e) => e.target === e.currentTarget && setFocusId(n.id)}
          onKeyDown={(e) => e.target === e.currentTarget && onKeyDown(e, row)}
          className="outline-none [&:focus-visible>div]:ring-2 [&:focus-visible>div]:ring-focus"
        >
          <div
            className={`flex items-center gap-1.5 rounded-lg py-1 pe-2 text-sm ${isSel ? 'bg-accent-soft text-accent-soft-foreground' : 'hover:bg-default'} ${n.disabled ? 'opacity-50' : 'cursor-pointer'}`}
            style={{ paddingInlineStart: `${(level - 1) * 20 + 4}px` }}
            onClick={() => {
              setFocusId(n.id)
              if (selectionMode === 'none' && has) toggleExpand(n.id)
              else activate(n)
            }}
          >
            {has ? (
              <span
                className="flex size-5 items-center justify-center rounded text-muted hover:bg-default"
                onClick={(e) => {
                  e.stopPropagation()
                  toggleExpand(n.id)
                }}
                aria-hidden
              >
                <ChevronRight className={`size-3.5 transition-transform rtl:-scale-x-100 ${open ? 'rotate-90' : ''}`} />
              </span>
            ) : (
              <span className="size-5" aria-hidden />
            )}
            {selectionMode === 'multiple' && (
              <span onClick={(e) => e.stopPropagation()} className="flex">
                <Checkbox aria-label={textOf(n)} isSelected={st.checked} isIndeterminate={st.indeterminate} isDisabled={n.disabled} onChange={() => toggleCheck(n)} excludeFromTabOrder>
                  <Checkbox.Content>
                    <Checkbox.Control>
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                  </Checkbox.Content>
                </Checkbox>
              </span>
            )}
            {n.icon && <span className="flex text-muted [&>svg]:size-4" aria-hidden>{n.icon}</span>}
            <span className="flex min-w-0 flex-1 truncate">{n.label}</span>
          </div>
          {has && open && (
            <ul role="group" className="flex flex-col">
              {render(n.children!, level + 1, n.id)}
            </ul>
          )}
          {parent === undefined && null}
        </li>
      )
    })

  return (
    <ul {...rest} role="tree" aria-label={ariaLabel} aria-multiselectable={selectionMode === 'multiple' || undefined} className={`flex flex-col ${className ?? ''}`}>
      {render(items, 1)}
    </ul>
  )
}
