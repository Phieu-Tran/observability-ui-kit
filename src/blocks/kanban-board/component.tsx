'use client'

import { useState, type DragEvent, type ReactNode } from 'react'
import { Button, Card, Dropdown, Label } from '@heroui/react'
import { EllipsisVertical, Plus } from '@gravity-ui/icons'
import type { DomProps } from '../../composites/_dom/dom'

export interface KanbanColumn {
  id: string
  title: string
  /** Work-in-progress limit; the count turns to a warning above it. */
  limit?: number
}

export interface KanbanBoardProps<T> extends DomProps {
  columns: KanbanColumn[]
  items: T[]
  getId: (item: T) => string
  getColumn: (item: T) => string
  /** Card title; also names the card and its menu. */
  getTitle: (item: T) => string
  /** Everything under the title: id, tags, due date, assignee. */
  renderCard?: (item: T) => ReactNode
  /** Drop, or "Move to" in the card menu (the keyboard path). */
  onMove: (id: string, column: string) => void
  /** Shows a + button in each column header. */
  onAdd?: (column: string) => void
  /** Minimum column width; the board scrolls sideways below it. */
  columnWidth?: string
  className?: string
}

const DND_TYPE = 'text/kanban-card'

/** Columns of cards moved by drag and drop, or by a "Move to" menu for keyboard and touch (Trello-style board, Tabler kanban). */
export function KanbanBoard<T>({ columns, items, getId, getColumn, getTitle, renderCard, onMove, onAdd, columnWidth = '16rem', className, ...rest }: KanbanBoardProps<T>) {
  const [over, setOver] = useState<string | null>(null)
  return (
    <div {...rest} className={['grid w-full grid-flow-col gap-4 overflow-x-auto pb-2', className].filter(Boolean).join(' ')} style={{ ...rest.style, gridAutoColumns: `minmax(${columnWidth}, 1fr)` }}>
      {columns.map((c) => {
        const cards = items.filter((i) => getColumn(i) === c.id)
        const full = c.limit !== undefined && cards.length > c.limit
        return (
          <section
            key={c.id}
            aria-label={c.title}
            onDragOver={(e: DragEvent) => {
              if (!e.dataTransfer.types.includes(DND_TYPE)) return
              e.preventDefault()
              setOver(c.id)
            }}
            onDragLeave={() => setOver((o) => (o === c.id ? null : o))}
            onDrop={(e: DragEvent) => {
              const id = e.dataTransfer.getData(DND_TYPE)
              if (id) onMove(id, c.id)
              setOver(null)
            }}
            className={`flex min-h-96 flex-col gap-3 rounded-2xl p-3 transition-colors ${over === c.id ? 'bg-accent-soft' : 'bg-surface'}`}
          >
            <header className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">
                {c.title}{' '}
                <span className={full ? 'text-warning' : 'text-muted'}>
                  {cards.length}
                  {c.limit !== undefined && ` / ${c.limit}`}
                  {full && <span className="sr-only"> (over the limit)</span>}
                </span>
              </h2>
              {onAdd && (
                <Button isIconOnly size="sm" variant="ghost" aria-label={`Add to ${c.title}`} onPress={() => onAdd(c.id)}>
                  <Plus />
                </Button>
              )}
            </header>
            {cards.map((item) => {
              const id = getId(item)
              const title = getTitle(item)
              return (
                <Card key={id} variant="secondary" draggable onDragStart={(e: DragEvent) => e.dataTransfer.setData(DND_TYPE, id)} className="cursor-grab active:cursor-grabbing" aria-label={title}>
                  <Card.Content className="flex flex-col gap-2 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-medium">{title}</span>
                      <Dropdown>
                        <Button isIconOnly size="sm" variant="ghost" aria-label={`Move ${title}`} className="-me-1 -mt-1 shrink-0">
                          <EllipsisVertical />
                        </Button>
                        <Dropdown.Popover>
                          <Dropdown.Menu aria-label="Move to" onAction={(k) => onMove(id, String(k))} disabledKeys={[c.id]}>
                            {columns.map((to) => (
                              <Dropdown.Item key={to.id} id={to.id} textValue={to.title}>
                                <Label>Move to {to.title}</Label>
                              </Dropdown.Item>
                            ))}
                          </Dropdown.Menu>
                        </Dropdown.Popover>
                      </Dropdown>
                    </div>
                    {renderCard?.(item)}
                  </Card.Content>
                </Card>
              )
            })}
          </section>
        )
      })}
    </div>
  )
}
