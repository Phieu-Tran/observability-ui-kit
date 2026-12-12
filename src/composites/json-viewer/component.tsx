'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { Button, SearchField } from '@heroui/react'
import { ChevronRight, ChevronsCollapseVertical, ChevronsExpandVertical } from '@gravity-ui/icons'
import { CopyButton } from '../copy-button/component'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface JsonViewerProps extends DomProps {
  /** Any JSON value (or a JSON string with `parse`). */
  data: unknown
  /** `data` is a JSON string to parse; a parse error is shown instead of the tree. */
  parse?: boolean
  /** Levels open at first (0: only the root line). */
  defaultExpandDepth?: number
  /** Name of the root ("payload"). */
  rootName?: string
  /** Keys in alphabetical order. */
  sortKeys?: boolean
  /** Longer strings are cut with a "show all" toggle. */
  maxStringLength?: number
  /** Copy buttons on each value (copies the JSON of that node). */
  copyable?: boolean
  /** A search box that opens and marks matching keys and values. */
  searchable?: boolean
  maxHeight?: number
  className?: string
}

type Path = (string | number)[]
const pathKey = (p: Path) => p.map((x) => (typeof x === 'number' ? `[${x}]` : `.${x}`)).join('')
const isObj = (v: unknown): v is Record<string, unknown> | unknown[] => typeof v === 'object' && v !== null

function Scalar({ value, max, mark }: { value: unknown; max: number; mark: (s: string) => ReactNode }) {
  const { t } = useKitI18n()
  const [all, setAll] = useState(false)
  if (typeof value === 'string') {
    const long = value.length > max
    const shown = long && !all ? `${value.slice(0, max)}…` : value
    return (
      <span className="break-all text-success">
        "{mark(shown)}"
        {long && (
          <button type="button" className="ms-1 rounded text-xs text-accent underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-focus" onClick={() => setAll((a) => !a)}>
            {all ? t('json.less') : t('json.more', { count: value.length })}
          </button>
        )}
      </span>
    )
  }
  if (typeof value === 'number') return <span className="text-accent">{mark(String(value))}</span>
  if (typeof value === 'boolean') return <span className="text-warning">{mark(String(value))}</span>
  if (value === null) return <span className="text-muted">null</span>
  return <span className="text-muted">{String(value)}</span>
}

/** Collapsible JSON tree: types in colour, counts on collapsed nodes, copy any node, search that opens the matches (API responses, webhook payloads, log fields, settings). */
export function JsonViewer({ data, parse, defaultExpandDepth = 1, rootName, sortKeys, maxStringLength = 120, copyable = true, searchable, maxHeight, className, ...rest }: JsonViewerProps) {
  const { t } = useKitI18n()
  const parsed = useMemo(() => {
    if (!parse || typeof data !== 'string') return { value: data, error: null as string | null }
    try {
      return { value: JSON.parse(data) as unknown, error: null }
    } catch (e) {
      return { value: undefined, error: e instanceof Error ? e.message : String(e) }
    }
  }, [data, parse])
  const [open, setOpen] = useState<Map<string, boolean>>(new Map())
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()

  // Paths whose subtree contains a match: opened while searching.
  const hits = useMemo(() => {
    const out = new Set<string>()
    if (!q) return out
    const walk = (v: unknown, p: Path): boolean => {
      let hit = false
      if (isObj(v)) {
        for (const [k, c] of Object.entries(v)) {
          const kp = [...p, Array.isArray(v) ? Number(k) : k]
          if (walk(c, kp) || (!Array.isArray(v) && k.toLowerCase().includes(q))) hit = true
        }
      } else hit = String(v).toLowerCase().includes(q)
      if (hit) out.add(pathKey(p))
      return hit
    }
    walk(parsed.value, [])
    return out
  }, [parsed.value, q])

  const isOpen = (p: Path) => {
    const k = pathKey(p)
    if (q && hits.has(k)) return true
    return open.get(k) ?? p.length < defaultExpandDepth
  }
  const toggle = (p: Path) => setOpen((m) => new Map(m).set(pathKey(p), !isOpen(p)))
  const setAll = (value: boolean) => {
    const m = new Map<string, boolean>()
    const walk = (v: unknown, p: Path) => {
      if (!isObj(v)) return
      m.set(pathKey(p), value)
      Object.entries(v).forEach(([k, c]) => walk(c, [...p, Array.isArray(v) ? Number(k) : k]))
    }
    walk(parsed.value, [])
    setOpen(m)
  }
  const mark = (s: string): ReactNode => {
    if (!q) return s
    const i = s.toLowerCase().indexOf(q)
    if (i < 0) return s
    return (
      <>
        {s.slice(0, i)}
        <mark className="rounded-sm bg-warning-soft text-warning-soft-foreground">{s.slice(i, i + q.length)}</mark>
        {s.slice(i + q.length)}
      </>
    )
  }

  // A plain function, not a component: a component defined here would remount its subtree on every render.
  const renderNode = (name: string | number | undefined, value: unknown, path: Path, last: boolean, key?: string): ReactNode => {
    const label =
      name === undefined ? null : (
        <>
          <span className={typeof name === 'number' ? 'text-muted' : 'text-foreground'}>{typeof name === 'number' ? name : mark(String(name))}</span>
          <span className="me-1.5 text-muted">:</span>
        </>
      )
    const copy = copyable && (
      <span className="ms-1 inline-flex align-middle opacity-0 transition-opacity group-hover/row:opacity-100 group-focus-within/row:opacity-100 [@media(hover:none)]:opacity-100">
        <CopyButton value={() => JSON.stringify(value, null, 2)} label={t('json.copyNode', { path: path.length ? pathKey(path).replace(/^\./, '') : (rootName ?? 'root') })} size="sm" className="size-6 min-w-6" />
      </span>
    )
    if (!isObj(value)) {
      return (
        <li key={key} className="group/row flex flex-wrap items-center ps-5">
          {label}
          <Scalar value={value} max={maxStringLength} mark={mark} />
          {!last && <span className="text-muted">,</span>}
          {copy}
        </li>
      )
    }
    const arr = Array.isArray(value)
    let entries = Object.entries(value)
    if (sortKeys && !arr) entries = entries.sort(([a], [b]) => a.localeCompare(b))
    const expanded = isOpen(path)
    const [o, c] = arr ? ['[', ']'] : ['{', '}']
    return (
      <li key={key} className="flex flex-col">
        <div className="group/row flex flex-wrap items-center">
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => toggle(path)}
            className="me-0.5 inline-flex size-5 items-center justify-center rounded text-muted outline-none hover:bg-default focus-visible:ring-2 focus-visible:ring-focus"
            aria-label={`${name ?? rootName ?? 'root'}, ${arr ? t('json.items', { count: entries.length }) : t('json.keys', { count: entries.length })}`}
          >
            <ChevronRight className={`size-3.5 transition-transform motion-reduce:transition-none ${expanded ? 'rotate-90' : 'rtl:rotate-180'}`} aria-hidden />
          </button>
          {label}
          <span className="text-muted">{o}</span>
          {!expanded && (
            <>
              <button type="button" tabIndex={-1} onClick={() => toggle(path)} className="mx-1 rounded bg-default px-1.5 text-xs text-muted">
                {arr ? t('json.items', { count: entries.length }) : t('json.keys', { count: entries.length })}
              </button>
              <span className="text-muted">
                {c}
                {!last && ','}
              </span>
            </>
          )}
          {copy}
        </div>
        {expanded && (
          <>
            <ul className="ms-2.5 border-s border-separator ps-2">
              {entries.map(([k, v], i) => renderNode(arr ? i : k, v, [...path, arr ? i : k], i === entries.length - 1, k))}
            </ul>
            <span className="ps-5 text-muted">
              {c}
              {!last && ','}
            </span>
          </>
        )}
      </li>
    )
  }

  return (
    <div {...rest} className={`flex w-full flex-col gap-2 ${className ?? ''}`}>
      {(searchable || isObj(parsed.value)) && !parsed.error && (
        <div className="flex flex-wrap items-center gap-2">
          {searchable && (
            <SearchField aria-label={t('json.search')} value={query} onChange={setQuery} className="min-w-48 flex-1">
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input placeholder={t('json.search')} />
                <SearchField.ClearButton />
              </SearchField.Group>
            </SearchField>
          )}
          {isObj(parsed.value) && (
            <div className="ms-auto flex gap-1">
              <Button size="sm" variant="ghost" onPress={() => setAll(true)}>
                <ChevronsExpandVertical />
                {t('json.expandAll')}
              </Button>
              <Button size="sm" variant="ghost" onPress={() => setAll(false)}>
                <ChevronsCollapseVertical />
                {t('json.collapseAll')}
              </Button>
            </div>
          )}
        </div>
      )}
      <div className="overflow-auto rounded-2xl bg-surface-secondary p-3 font-mono text-[13px] leading-6" style={{ maxHeight }}>
        {parsed.error ? (
          <p role="alert" className="text-danger">
            {t('json.invalid', { error: parsed.error })}
          </p>
        ) : (
          <ul aria-label={rootName ?? t('json.label')}>
            {renderNode(rootName, parsed.value, [], true, 'root')}
          </ul>
        )}
      </div>
    </div>
  )
}
