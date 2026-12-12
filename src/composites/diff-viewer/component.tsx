'use client'

import { Fragment, useMemo, useState, type ReactNode } from 'react'
import { Button, ToggleButton, ToggleButtonGroup } from '@heroui/react'
import { ChevronsExpandVertical } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export type DiffOp = 'same' | 'add' | 'del'
export interface DiffLine {
  op: DiffOp
  text: string
  /** Line number in the old text (same, del) and in the new text (same, add). */
  oldNo?: number
  newNo?: number
}

/**
 * Line diff by longest common subsequence: what was kept, removed and added, in order. Good for configs, documents and
 * code up to a few thousand lines; above `limit` lines it falls back to "everything changed".
 */
export function diffLines(a: string, b: string, { ignoreWhitespace = false, limit = 4000 }: { ignoreWhitespace?: boolean; limit?: number } = {}): DiffLine[] {
  const A = a.replace(/\r\n?/g, '\n').split('\n')
  const B = b.replace(/\r\n?/g, '\n').split('\n')
  const norm = (s: string) => (ignoreWhitespace ? s.replace(/\s+/g, ' ').trim() : s)
  // Same lines at both ends need no table.
  let start = 0
  while (start < A.length && start < B.length && norm(A[start]) === norm(B[start])) start++
  let endA = A.length
  let endB = B.length
  while (endA > start && endB > start && norm(A[endA - 1]) === norm(B[endB - 1])) {
    endA--
    endB--
  }
  const out: DiffLine[] = []
  for (let i = 0; i < start; i++) out.push({ op: 'same', text: B[i], oldNo: i + 1, newNo: i + 1 })
  const a2 = A.slice(start, endA)
  const b2 = B.slice(start, endB)
  const n = a2.length
  const m = b2.length
  const mid: DiffLine[] = []
  if (n * m > limit * limit) {
    a2.forEach((t, i) => mid.push({ op: 'del', text: t, oldNo: start + i + 1 }))
    b2.forEach((t, j) => mid.push({ op: 'add', text: t, newNo: start + j + 1 }))
  } else {
    // lcs[i][j]: length of the LCS of a2[i..] and b2[j..].
    const lcs = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1))
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) lcs[i][j] = norm(a2[i]) === norm(b2[j]) ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1])
    let i = 0
    let j = 0
    while (i < n || j < m) {
      if (i < n && j < m && norm(a2[i]) === norm(b2[j])) {
        mid.push({ op: 'same', text: b2[j], oldNo: start + i + 1, newNo: start + j + 1 })
        i++
        j++
      } else if (j < m && (i === n || lcs[i][j + 1] >= lcs[i + 1][j])) {
        mid.push({ op: 'add', text: b2[j], newNo: start + j + 1 })
        j++
      } else {
        mid.push({ op: 'del', text: a2[i], oldNo: start + i + 1 })
        i++
      }
    }
    // Show removals before additions inside each changed block, as reviewers expect.
    for (let k = 0; k < mid.length; ) {
      if (mid[k].op === 'same') {
        k++
        continue
      }
      let e = k
      while (e < mid.length && mid[e].op !== 'same') e++
      const block = mid.slice(k, e)
      mid.splice(k, e - k, ...block.filter((l) => l.op === 'del'), ...block.filter((l) => l.op === 'add'))
      k = e
    }
  }
  out.push(...mid)
  for (let i = endA, j = endB; i < A.length; i++, j++) out.push({ op: 'same', text: B[j], oldNo: i + 1, newNo: j + 1 })
  return out
}

/** Word-level changes between two lines, for highlighting inside a changed pair. */
function wordDiff(a: string, b: string): { a: ReactNode; b: ReactNode } {
  const A = a.split(/(\s+|\b)/).filter(Boolean)
  const B = b.split(/(\s+|\b)/).filter(Boolean)
  if (A.length * B.length > 40000) return { a, b }
  const n = A.length
  const m = B.length
  const lcs = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1))
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) lcs[i][j] = A[i] === B[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1])
  const ra: ReactNode[] = []
  const rb: ReactNode[] = []
  let i = 0
  let j = 0
  while (i < n || j < m) {
    if (i < n && j < m && A[i] === B[j]) {
      ra.push(A[i])
      rb.push(B[j])
      i++
      j++
    } else if (j < m && (i === n || lcs[i][j + 1] >= lcs[i + 1][j])) rb.push(<mark key={`b${j}`} className="rounded-sm bg-success/25 text-inherit">{B[j++]}</mark>)
    else ra.push(<mark key={`a${i}`} className="rounded-sm bg-danger/25 text-inherit">{A[i++]}</mark>)
  }
  return { a: ra, b: rb }
}

export interface DiffViewerProps extends DomProps {
  oldText: string
  newText: string
  /** Titles over the two sides ("v2.3", "v2.4"). */
  oldLabel?: string
  newLabel?: string
  /** unified: one column (narrow screens) · split: side by side. Default split from md up. */
  view?: 'unified' | 'split'
  /** Show the view switch. Default true. */
  viewToggle?: boolean
  /** Unchanged lines kept around each change; the rest fold (Show n lines). */
  context?: number
  ignoreWhitespace?: boolean
  /** Highlight changed words inside a changed line pair. Default true. */
  wordLevel?: boolean
  maxHeight?: number
  className?: string
}

type Row = { kind: 'line'; left?: DiffLine; right?: DiffLine } | { kind: 'fold'; from: number; count: number }

/** Compare two texts: unified or side by side, line numbers, word-level highlights, unchanged stretches folded (GitHub diff, react-diff-viewer). */
export function DiffViewer({ oldText, newText, oldLabel, newLabel, view: viewProp, viewToggle = true, context = 3, ignoreWhitespace, wordLevel = true, maxHeight, className, ...rest }: DiffViewerProps) {
  const { t, number } = useKitI18n()
  const lines = useMemo(() => diffLines(oldText, newText, { ignoreWhitespace }), [oldText, newText, ignoreWhitespace])
  const [viewState, setViewState] = useState<'unified' | 'split'>(viewProp ?? 'split')
  const view = viewProp ?? viewState
  const [opened, setOpened] = useState<Set<number>>(new Set())
  const added = lines.filter((l) => l.op === 'add').length
  const removed = lines.filter((l) => l.op === 'del').length

  // Lines to show: changes plus `context` around them; folds for the rest.
  const keep = useMemo(() => {
    const k = new Array(lines.length).fill(false) as boolean[]
    lines.forEach((l, i) => {
      if (l.op === 'same') return
      for (let j = Math.max(0, i - context); j <= Math.min(lines.length - 1, i + context); j++) k[j] = true
    })
    return k
  }, [lines, context])

  const rows: Row[] = useMemo(() => {
    const out: Row[] = []
    let i = 0
    while (i < lines.length) {
      if (!keep[i] && !opened.has(i)) {
        let e = i
        while (e < lines.length && !keep[e] && !opened.has(e)) e++
        out.push({ kind: 'fold', from: i, count: e - i })
        i = e
        continue
      }
      const l = lines[i]
      if (view === 'unified' || l.op === 'same') {
        out.push(view === 'unified' ? { kind: 'line', left: l } : { kind: 'line', left: l, right: l })
        i++
        continue
      }
      // Split view: pair removals with the additions that follow them.
      let e = i
      while (e < lines.length && lines[e].op === 'del') e++
      let f = e
      while (f < lines.length && lines[f].op === 'add') f++
      const dels = lines.slice(i, e)
      const adds = lines.slice(e, f)
      for (let k = 0; k < Math.max(dels.length, adds.length); k++) out.push({ kind: 'line', left: dels[k], right: adds[k] })
      i = f
    }
    return out
  }, [lines, keep, opened, view])

  const openFold = (from: number, count: number) =>
    setOpened((s) => {
      const n = new Set(s)
      for (let i = from; i < from + count; i++) n.add(i)
      return n
    })
  const tone = (op?: DiffOp) => (op === 'add' ? 'bg-success/10' : op === 'del' ? 'bg-danger/10' : '')
  const sign = (op?: DiffOp) => (op === 'add' ? '+' : op === 'del' ? '−' : ' ')
  const no = (n?: number) => (
    <td className="w-10 select-none px-2 text-end align-top text-muted tabular-nums" aria-hidden>
      {n ?? ''}
    </td>
  )
  const cell = (l: DiffLine | undefined, words?: ReactNode) => (
    <td className={`px-2 align-top whitespace-pre-wrap break-all ${view === 'split' ? 'w-1/2' : ''} ${l ? tone(l.op) : 'bg-default/40'}`}>
      {l && (
        <>
          <span className={`me-2 select-none ${l.op === 'add' ? 'text-success' : l.op === 'del' ? 'text-danger' : 'text-muted'}`} aria-hidden>
            {sign(l.op)}
          </span>
          <span className="sr-only">{l.op === 'add' ? t('diff.added') : l.op === 'del' ? t('diff.removed') : ''}</span>
          {words ?? l.text}
        </>
      )}
    </td>
  )

  return (
    <div {...rest} className={`flex w-full flex-col gap-2 ${className ?? ''}`}>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="font-medium text-success tabular-nums">+{number(added)}</span>
        <span className="font-medium text-danger tabular-nums">−{number(removed)}</span>
        <span className="sr-only">{t('diff.summary', { added: number(added), removed: number(removed) })}</span>
        {viewToggle && !viewProp && (
          <ToggleButtonGroup aria-label={t('diff.view')} selectionMode="single" disallowEmptySelection selectedKeys={new Set([view])} onSelectionChange={(k) => setViewState([...k][0] as 'unified' | 'split')} size="sm" className="ms-auto">
            <ToggleButton id="split">{t('diff.split')}</ToggleButton>
            <ToggleButton id="unified">
              <ToggleButtonGroup.Separator />
              {t('diff.unified')}
            </ToggleButton>
          </ToggleButtonGroup>
        )}
      </div>
      <div className="overflow-auto rounded-2xl border border-separator font-mono text-[13px] leading-6" style={{ maxHeight }}>
        <table className="w-full border-collapse">
          {(oldLabel || newLabel) && (
            <thead className="sticky top-0 z-[1] bg-surface-secondary text-xs font-medium">
              <tr>
                {view === 'split' ? (
                  <>
                    <th colSpan={2} className="px-3 py-2 text-start">
                      {oldLabel}
                    </th>
                    <th colSpan={2} className="border-s border-separator px-3 py-2 text-start">
                      {newLabel}
                    </th>
                  </>
                ) : (
                  <th colSpan={3} className="px-3 py-2 text-start">
                    {oldLabel} → {newLabel}
                  </th>
                )}
              </tr>
            </thead>
          )}
          <tbody>
            {rows.map((r, i) => {
              if (r.kind === 'fold') {
                return (
                  <tr key={`f${r.from}`}>
                    <td colSpan={view === 'split' ? 4 : 3} className="bg-surface-secondary px-2 py-0.5">
                      <Button size="sm" variant="ghost" className="h-7 text-xs" onPress={() => openFold(r.from, r.count)}>
                        <ChevronsExpandVertical />
                        {t('diff.showLines', { count: number(r.count) })}
                      </Button>
                    </td>
                  </tr>
                )
              }
              if (view === 'unified') {
                const l = r.left!
                return (
                  <tr key={i} className={tone(l.op)}>
                    {no(l.oldNo)}
                    {no(l.newNo)}
                    {cell(l)}
                  </tr>
                )
              }
              const pair = wordLevel && r.left?.op === 'del' && r.right?.op === 'add' ? wordDiff(r.left.text, r.right.text) : null
              return (
                <Fragment key={i}>
                  <tr>
                    {no(r.left?.oldNo)}
                    {cell(r.left, pair?.a)}
                    <td className="w-10 select-none border-s border-separator px-2 text-end align-top text-muted tabular-nums" aria-hidden>
                      {r.right?.newNo ?? ''}
                    </td>
                    {cell(r.right, pair?.b)}
                  </tr>
                </Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
