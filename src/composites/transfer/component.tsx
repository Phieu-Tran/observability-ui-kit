'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { Button, Checkbox, Description, Label, ListBox, SearchField } from '@heroui/react'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface TransferItem {
  key: string
  title: string
  description?: string
  disabled?: boolean
}

export interface TransferProps extends DomProps {
  dataSource: TransferItem[]
  /** Keys in the right-hand list. */
  targetKeys?: string[]
  defaultTargetKeys?: string[]
  onChange?: (targetKeys: string[], direction: 'left' | 'right', moved: string[]) => void
  titles?: [ReactNode, ReactNode]
  /** Plain-text names of the two lists, used for accessible labels. */
  listNames?: [string, string]
  showSearch?: boolean
  /** Height of each list in px. */
  listHeight?: number
  renderItem?: (item: TransferItem) => ReactNode
  className?: string
}

interface PaneProps {
  name: string
  title: ReactNode
  items: TransferItem[]
  checked: Set<string>
  onChecked: (keys: Set<string>) => void
  showSearch?: boolean
  height: number
  renderItem?: (item: TransferItem) => ReactNode
}

function Pane({ name, title, items, checked, onChecked, showSearch, height, renderItem }: PaneProps) {
  const { t } = useKitI18n()
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const shown = q ? items.filter((i) => `${i.title} ${i.description ?? ''}`.toLowerCase().includes(q)) : items
  const enabled = shown.filter((i) => !i.disabled)
  const on = enabled.filter((i) => checked.has(i.key)).length

  return (
    <section aria-label={name} className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-separator bg-surface">
      <header className="flex items-center gap-2 border-b border-separator px-3 py-2.5">
        <Checkbox
          aria-label={t('transfer.selectAllIn', { name })}
          isSelected={enabled.length > 0 && on === enabled.length}
          isIndeterminate={on > 0 && on < enabled.length}
          isDisabled={!enabled.length}
          onChange={(sel) => {
            const next = new Set(checked)
            enabled.forEach((i) => (sel ? next.add(i.key) : next.delete(i.key)))
            onChecked(next)
          }}
        >
          <Checkbox.Content>
            <Checkbox.Control>
              <Checkbox.Indicator />
            </Checkbox.Control>
          </Checkbox.Content>
        </Checkbox>
        <span className="text-sm font-medium">{title}</span>
        <span className="ms-auto text-xs text-muted tabular-nums" aria-live="polite">
          {t(items.length === 1 ? 'transfer.item' : 'transfer.items', { count: checked.size ? `${checked.size}/${items.length}` : items.length })}
        </span>
      </header>
      {showSearch && (
        <div className="px-2 pt-2">
          <SearchField aria-label={t('transfer.searchIn', { name })} value={query} onChange={setQuery}>
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input placeholder={t('transfer.search')} />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
        </div>
      )}
      <div className="overflow-y-auto p-1.5" style={{ height }}>
        {shown.length ? (
          <ListBox
            aria-label={name}
            selectionMode="multiple"
            selectedKeys={checked}
            disabledKeys={shown.filter((i) => i.disabled).map((i) => i.key)}
            onSelectionChange={(keys) => {
              // Keep checked items that the search hides.
              const visible = new Set(shown.map((i) => i.key))
              const next = new Set([...checked].filter((k) => !visible.has(k)))
              if (keys === 'all') enabled.forEach((i) => next.add(i.key))
              else keys.forEach((k) => next.add(String(k)))
              onChecked(next)
            }}
          >
            {shown.map((i) => (
              <ListBox.Item key={i.key} id={i.key} textValue={i.title} className="text-sm">
                <div className="flex min-w-0 flex-1 flex-col">
                  {renderItem ? (
                    renderItem(i)
                  ) : (
                    <>
                      <Label className="truncate">{i.title}</Label>
                      {i.description && <Description className="truncate">{i.description}</Description>}
                    </>
                  )}
                </div>
                <ListBox.ItemIndicator />
              </ListBox.Item>
            ))}
          </ListBox>
        ) : (
          <p className="flex h-full items-center justify-center text-sm text-muted">{q ? t('transfer.noMatch') : t('transfer.empty')}</p>
        )}
      </div>
    </section>
  )
}

/**
 * Move items between two lists (AntD Transfer): check items on either side, then move them across.
 * Each side has select-all (with a mixed state), search and a live count.
 */
export function Transfer({
  dataSource,
  targetKeys,
  defaultTargetKeys = [],
  onChange,
  titles: titlesProp,
  listNames,
  showSearch,
  listHeight = 240,
  renderItem,
  className,
  ...rest
}: TransferProps) {
  const { t } = useKitI18n()
  const titles = titlesProp ?? [t('transfer.available'), t('transfer.selected')]
  const [inner, setInner] = useState<string[]>(defaultTargetKeys)
  const target = targetKeys ?? inner
  const targetSet = useMemo(() => new Set(target), [target])
  const [leftChecked, setLeftChecked] = useState<Set<string>>(new Set())
  const [rightChecked, setRightChecked] = useState<Set<string>>(new Set())
  const names: [string, string] = listNames ?? [typeof titles[0] === 'string' ? titles[0] : t('transfer.source'), typeof titles[1] === 'string' ? titles[1] : t('transfer.target')]

  const left = dataSource.filter((i) => !targetSet.has(i.key))
  // The right list keeps the order in which keys were added.
  const right = target.map((k) => dataSource.find((i) => i.key === k)).filter((i): i is TransferItem => Boolean(i))

  const move = (dir: 'left' | 'right') => {
    const moving = [...(dir === 'right' ? leftChecked : rightChecked)]
    const next = dir === 'right' ? [...target, ...moving] : target.filter((k) => !moving.includes(k))
    if (targetKeys === undefined) setInner(next)
    onChange?.(next, dir, moving)
    if (dir === 'right') setLeftChecked(new Set())
    else setRightChecked(new Set())
  }

  return (
    <div {...rest} className={`flex flex-col items-stretch gap-3 sm:flex-row sm:items-center ${className ?? ''}`}>
      <Pane name={names[0]} title={titles[0]} items={left} checked={leftChecked} onChecked={setLeftChecked} showSearch={showSearch} height={listHeight} renderItem={renderItem} />
      <div className="flex justify-center gap-2 sm:flex-col">
        <Button isIconOnly size="sm" variant="secondary" aria-label={t('transfer.moveTo', { name: names[1] })} isDisabled={!leftChecked.size} onPress={() => move('right')}>
          <ChevronDown className="sm:hidden" />
          <ChevronRight className="hidden sm:block rtl:-scale-x-100" />
        </Button>
        <Button isIconOnly size="sm" variant="secondary" aria-label={t('transfer.moveTo', { name: names[0] })} isDisabled={!rightChecked.size} onPress={() => move('left')}>
          <ChevronUp className="sm:hidden" />
          <ChevronLeft className="hidden sm:block rtl:-scale-x-100" />
        </Button>
      </div>
      <Pane name={names[1]} title={titles[1]} items={right} checked={rightChecked} onChecked={setRightChecked} showSearch={showSearch} height={listHeight} renderItem={renderItem} />
    </div>
  )
}
