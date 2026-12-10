'use client'

import { useId, useRef, useState, type DragEvent, type ReactNode } from 'react'
import { Button, CloseButton, ProgressBar, Label } from '@heroui/react'
import { CircleCheckFill, CircleExclamationFill, CloudArrowUpIn, File as FileIcon } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface UploadItem {
  id: string
  name: string
  size: number
  /** 0–100 while uploading. */
  progress?: number
  status: 'uploading' | 'done' | 'error'
  error?: string
}

export interface DropzoneProps extends DomProps {
  /** Same as <input accept>, e.g. "image/*,.pdf". */
  accept?: string
  multiple?: boolean
  /** Max size per file in bytes. */
  maxSize?: number
  isDisabled?: boolean
  label?: string
  hint?: ReactNode
  /** Accepted files after validation. */
  onFiles?: (files: File[]) => void
  /** Rejected files with reasons. */
  onReject?: (rejected: { file: File; reason: string }[]) => void
  /** Files to list under the zone (upload state is owned by the caller). */
  items?: UploadItem[]
  onRemove?: (id: string) => void
  className?: string
}

export const formatBytes = (n: number) => (n < 1024 ? `${n} B` : n < 1024 ** 2 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 ** 2).toFixed(1)} MB`)

function matches(file: File, accept?: string) {
  if (!accept) return true
  return accept.split(',').some((raw) => {
    const a = raw.trim().toLowerCase()
    if (a.startsWith('.')) return file.name.toLowerCase().endsWith(a)
    if (a.endsWith('/*')) return file.type.startsWith(a.slice(0, -1))
    return file.type === a
  })
}

/** Drag-and-drop or click-to-browse file upload with validation and a progress list (AntD Upload.Dragger, Tabler dropzone). */
export function Dropzone({ accept, multiple = true, maxSize, isDisabled, label: labelProp, hint, onFiles, onReject, items = [], onRemove, className, ...rest }: DropzoneProps) {
  const input = useRef<HTMLInputElement>(null)
  const { t } = useKitI18n()
  const label = labelProp ?? t('upload.label')
  const [over, setOver] = useState(false)
  const hintId = useId()

  const take = (list: FileList | null) => {
    if (!list || isDisabled) return
    const files = Array.from(list).slice(0, multiple ? undefined : 1)
    const ok: File[] = []
    const bad: { file: File; reason: string }[] = []
    for (const f of files) {
      if (!matches(f, accept)) bad.push({ file: f, reason: t('upload.typeNotAllowed') })
      else if (maxSize && f.size > maxSize) bad.push({ file: f, reason: t('upload.tooLarge', { size: formatBytes(maxSize) }) })
      else ok.push(f)
    }
    if (ok.length) onFiles?.(ok)
    if (bad.length) onReject?.(bad)
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    take(e.dataTransfer.files)
  }

  return (
    <div {...rest} className={`flex w-full flex-col gap-3 ${className ?? ''}`}>
      <Label>{label}</Label>
      <div
        onDragOver={(e) => {
          e.preventDefault()
          if (!isDisabled) setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
          over ? 'border-accent bg-accent-soft' : 'border-separator bg-surface'
        } ${isDisabled ? 'opacity-50' : ''}`}
        data-testid="dropzone"
      >
        <CloudArrowUpIn className="size-8 text-muted" aria-hidden />
        <p className="text-sm">
          <span className="font-medium">{t('upload.drop')}</span> <span className="text-muted">{t('upload.or')}</span>
        </p>
        <Button size="sm" variant="secondary" isDisabled={isDisabled} onPress={() => input.current?.click()} aria-describedby={hintId}>
          {t('upload.browse')}
        </Button>
        <p id={hintId} className="text-xs text-muted">
          {hint ?? [accept && t('upload.accepted', { types: accept }), maxSize && t('upload.maxEach', { size: formatBytes(maxSize) })].filter(Boolean).join(' · ')}
        </p>
        <input
          ref={input}
          type="file"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          accept={accept}
          multiple={multiple}
          disabled={isDisabled}
          onChange={(e) => {
            take(e.target.files)
            e.target.value = ''
          }}
        />
      </div>
      {items.length > 0 && (
        <ul className="flex flex-col gap-2" aria-label={t('upload.files')}>
          {items.map((it) => (
            <li key={it.id} className="flex items-center gap-3 rounded-xl border border-separator px-3 py-2">
              <FileIcon className="size-5 shrink-0 text-muted" aria-hidden />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate font-medium">{it.name}</span>
                  <span className="shrink-0 text-xs text-muted tabular-nums">{formatBytes(it.size)}</span>
                </div>
                {it.status === 'uploading' && (
                  <ProgressBar aria-label={t('upload.uploading', { name: it.name })} size="sm" value={it.progress ?? 0}>
                    <ProgressBar.Track>
                      <ProgressBar.Fill />
                    </ProgressBar.Track>
                  </ProgressBar>
                )}
                {it.status === 'error' && <span className="text-xs text-danger">{it.error ?? t('upload.failed')}</span>}
              </div>
              {it.status === 'done' && <CircleCheckFill className="size-4 shrink-0 text-success" aria-label={t('upload.done')} />}
              {it.status === 'error' && <CircleExclamationFill className="size-4 shrink-0 text-danger" aria-label={t('upload.error')} />}
              {onRemove && <CloseButton aria-label={t('upload.remove', { name: it.name })} onPress={() => onRemove(it.id)} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
