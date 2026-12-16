'use client'

import { useId, useState } from 'react'
import { Description, Dropdown, Label, type Selection } from '@heroui/react'
import { Button as AriaButton } from 'react-aria-components'
import { ChevronsExpandVertical } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface InlineSelectOption {
  id: string
  label: string
  description?: string
}

interface InlineSelectBase extends DomProps {
  options: InlineSelectOption[]
  /** The words around it are not its label: say what it picks ("Time range", "Team"). */
  'aria-label': string
  isDisabled?: boolean
  /** Form field name: the pick is sent as a hidden input (one per pick). */
  name?: string
  /** Widest the value may grow before it is cut with an ellipsis (CSS length). */
  maxWidth?: string
  placement?: 'bottom start' | 'bottom end' | 'top start' | 'top end' | 'bottom'
  /** Text when nothing is picked ("all services"). */
  placeholder?: string
  className?: string
}

export interface InlineSelectSingleProps extends InlineSelectBase {
  selectionMode?: 'single'
  value?: string
  defaultValue?: string
  onChange?: (id: string) => void
}

export interface InlineSelectMultipleProps extends InlineSelectBase {
  selectionMode: 'multiple'
  value?: string[]
  defaultValue?: string[]
  onChange?: (ids: string[]) => void
}

export type InlineSelectProps = InlineSelectSingleProps | InlineSelectMultipleProps

const asList = (v: string | string[] | undefined) => (v === undefined ? undefined : Array.isArray(v) ? v : [v])

/**
 * A choice inside a sentence (HeroUI Pro Inline Select, Linear / Notion filters): "Show errors from [all services] in
 * the [last hour]". The value reads as part of the text, in the accent colour with a small chevron; pressing it opens
 * the list. Built on HeroUI Dropdown so it renders only inline elements and is valid inside a paragraph; multiple
 * picks are joined the way the page language lists things ("checkout and payments").
 */
export function InlineSelect(props: InlineSelectProps) {
  const { options, isDisabled, name, maxWidth = '12rem', placement = 'bottom start', placeholder, className, style, 'aria-label': ariaLabel, ...rest } = props
  const { locale } = useKitI18n()
  const multiple = props.selectionMode === 'multiple'
  // Only DOM props go to the wrapper; the selection props are read from `props`.
  const { selectionMode: _m, value: _v, defaultValue: _d, onChange: _c, ...dom } = rest as typeof rest & Partial<InlineSelectMultipleProps>
  const [own, setOwn] = useState<string[]>(() => asList(props.defaultValue) ?? [])
  const picked = asList(props.value) ?? own
  const labelId = useId()
  const valueId = useId()

  const labels = options.filter((o) => picked.includes(o.id)).map((o) => o.label)
  const text = labels.length ? new Intl.ListFormat(locale, { type: 'conjunction' }).format(labels) : (placeholder ?? '')

  const change = (keys: Selection) => {
    const next = keys === 'all' ? options.map((o) => o.id) : [...keys].map(String)
    if (!multiple && next.length === 0) return
    if (props.value === undefined) setOwn(next)
    if (props.selectionMode === 'multiple') props.onChange?.(next)
    else props.onChange?.(next[0])
  }

  return (
    <span {...dom} style={style} className={['inline-flex align-baseline', className].filter(Boolean).join(' ')}>
      <span id={labelId} hidden>
        {ariaLabel}
      </span>
      <Dropdown>
        <AriaButton
          isDisabled={isDisabled}
          aria-labelledby={`${labelId} ${valueId}`}
          className="inline-flex cursor-pointer items-baseline gap-0.5 rounded-md px-1 font-medium text-accent underline decoration-accent/40 decoration-dotted underline-offset-4 outline-none transition-colors data-[disabled]:cursor-default data-[disabled]:opacity-50 data-[focus-visible]:ring-2 data-[focus-visible]:ring-focus data-[hovered]:bg-accent-soft data-[pressed]:bg-accent-soft motion-reduce:transition-none"
        >
          <span id={valueId} className="truncate" style={{ maxWidth }}>
            {text}
          </span>
          <ChevronsExpandVertical aria-hidden className="size-[0.75em] shrink-0 self-center opacity-70" />
        </AriaButton>
        <Dropdown.Popover placement={placement} className="min-w-44">
          <Dropdown.Menu aria-label={ariaLabel} selectionMode={multiple ? 'multiple' : 'single'} selectedKeys={new Set(picked)} onSelectionChange={change} disallowEmptySelection={!multiple}>
            {options.map((o) => (
              <Dropdown.Item key={o.id} id={o.id} textValue={o.label}>
                <Dropdown.ItemIndicator />
                {o.description ? (
                  <span className="flex flex-col">
                    <Label>{o.label}</Label>
                    <Description>{o.description}</Description>
                  </span>
                ) : (
                  <Label>{o.label}</Label>
                )}
              </Dropdown.Item>
            ))}
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>
      {name && picked.map((id) => <input key={id} type="hidden" name={name} value={id} />)}
    </span>
  )
}
