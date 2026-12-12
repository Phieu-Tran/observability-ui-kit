'use client'

import { useCallback, useEffect, useId, useRef, useState, type DragEvent, type ReactNode } from 'react'
import { Button, CloseButton, ProgressBar, Label } from '@heroui/react'
import { ArrowsRotateLeft, CircleCheckFill, CircleExclamationFill, CloudArrowUpIn, File as FileIcon } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface UploadItem {
  id: string
  name: string
  size: number
  /** 0–100 while uploading. */
  progress?: number
  /** queued: waiting for a free slot · canceled: stopped by the user (Retry starts it again). */
  status: 'queued' | 'uploading' | 'done' | 'error' | 'canceled'
  error?: string
  /** A thumbnail for images (an object URL or the uploaded file's URL). */
  previewUrl?: string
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
  /** Shows Retry on failed and canceled files. */
  onRetry?: (id: string) => void
  /** Shows Cancel on files that are uploading or queued. */
  onCancel?: (id: string) => void
  /** Most files in the list; further ones are rejected with a reason. */
  maxFiles?: number
  /** A one-line zone for tight spaces (a form row, a side panel). */
  compact?: boolean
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
export function Dropzone({ accept, multiple = true, maxSize, isDisabled, label: labelProp, hint, onFiles, onReject, items = [], onRemove, onRetry, onCancel, maxFiles, compact, className, ...rest }: DropzoneProps) {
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
    const room = maxFiles === undefined ? Infinity : Math.max(0, maxFiles - items.filter((i) => i.status !== 'canceled').length)
    for (const f of files) {
      if (ok.length >= room) bad.push({ file: f, reason: t('upload.tooMany', { max: maxFiles ?? 0 }) })
      else if (!matches(f, accept)) bad.push({ file: f, reason: t('upload.typeNotAllowed') })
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
        className={`flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed text-center transition-colors ${compact ? 'flex-row flex-wrap px-4 py-3' : 'flex-col px-6 py-8'} ${
          over ? 'border-accent bg-accent-soft' : 'border-separator bg-surface'
        } ${isDisabled ? 'opacity-50' : ''}`}
        data-testid="dropzone"
      >
        <CloudArrowUpIn className={compact ? 'size-5 text-muted' : 'size-8 text-muted'} aria-hidden />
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
              {it.previewUrl ? (
                <img src={it.previewUrl} alt="" className="size-9 shrink-0 rounded-lg object-cover" />
              ) : (
                <FileIcon className="size-5 shrink-0 text-muted" aria-hidden />
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate font-medium">{it.name}</span>
                  <span className="shrink-0 text-xs text-muted tabular-nums">
                    {it.status === 'uploading' ? `${Math.round(it.progress ?? 0)}% · ` : ''}
                    {formatBytes(it.size)}
                  </span>
                </div>
                {it.status === 'uploading' && (
                  <ProgressBar aria-label={t('upload.uploading', { name: it.name })} size="sm" value={it.progress ?? 0}>
                    <ProgressBar.Track>
                      <ProgressBar.Fill />
                    </ProgressBar.Track>
                  </ProgressBar>
                )}
                {it.status === 'queued' && <span className="text-xs text-muted">{t('upload.queued')}</span>}
                {it.status === 'canceled' && <span className="text-xs text-muted">{t('upload.canceled')}</span>}
                {it.status === 'error' && <span className="text-xs text-danger">{it.error ?? t('upload.failed')}</span>}
              </div>
              {it.status === 'done' && <CircleCheckFill className="size-4 shrink-0 text-success" aria-label={t('upload.done')} />}
              {it.status === 'error' && <CircleExclamationFill className="size-4 shrink-0 text-danger" aria-label={t('upload.error')} />}
              {onRetry && (it.status === 'error' || it.status === 'canceled') && (
                <Button size="sm" variant="ghost" isIconOnly aria-label={t('upload.retry', { name: it.name })} onPress={() => onRetry(it.id)}>
                  <ArrowsRotateLeft />
                </Button>
              )}
              {onCancel && (it.status === 'uploading' || it.status === 'queued') ? (
                <Button size="sm" variant="ghost" onPress={() => onCancel(it.id)} aria-label={t('upload.cancel', { name: it.name })}>
                  {t('upload.cancelShort')}
                </Button>
              ) : (
                onRemove && <CloseButton aria-label={t('upload.remove', { name: it.name })} onPress={() => onRemove(it.id)} />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export interface UploadOptions {
  /** Call with 0–100 as bytes go out. */
  onProgress: (percent: number) => void
  /** Aborted when the user presses Cancel or removes the file. */
  signal: AbortSignal
}

/** Sends one file; resolve when the server accepted it (with the stored file's URL if you like), reject with an Error to show its message. */
export type UploadFn = (file: File, options: UploadOptions) => Promise<string | void>

/**
 * Upload queue for Dropzone: files wait for a free slot (`concurrency`), show progress, can be canceled, retried and
 * removed; images get a thumbnail. Spread `dropzoneProps` on Dropzone.
 */
export function useUploads(upload: UploadFn, { concurrency = 3 }: { concurrency?: number } = {}) {
  const [items, setItems] = useState<UploadItem[]>([])
  const files = useRef(new Map<string, File>())
  const aborts = useRef(new Map<string, AbortController>())
  const urls = useRef(new Map<string, string>())
  const uploadRef = useRef(upload)
  uploadRef.current = upload

  const patch = useCallback((id: string, p: Partial<UploadItem>) => setItems((l) => l.map((it) => (it.id === id ? { ...it, ...p } : it))), [])

  // Start queued files while there is room.
  useEffect(() => {
    const running = items.filter((i) => i.status === 'uploading').length
    const next = items.filter((i) => i.status === 'queued').slice(0, Math.max(0, concurrency - running))
    for (const it of next) {
      const file = files.current.get(it.id)
      if (!file) continue
      const ctrl = new AbortController()
      aborts.current.set(it.id, ctrl)
      patch(it.id, { status: 'uploading', progress: 0, error: undefined })
      uploadRef
        .current(file, { signal: ctrl.signal, onProgress: (p) => !ctrl.signal.aborted && patch(it.id, { progress: Math.max(0, Math.min(100, p)) }) })
        .then(() => !ctrl.signal.aborted && patch(it.id, { status: 'done', progress: 100 }))
        .catch((e: unknown) => !ctrl.signal.aborted && patch(it.id, { status: 'error', error: e instanceof Error ? e.message : String(e) }))
        .finally(() => aborts.current.delete(it.id))
    }
  }, [items, concurrency, patch])

  useEffect(
    () => () => {
      aborts.current.forEach((c) => c.abort())
      urls.current.forEach((u) => URL.revokeObjectURL(u))
    },
    [],
  )

  const add = useCallback((list: File[]) => {
    const now = Date.now()
    const added = list.map((f, i) => {
      const id = `${now}-${i}-${f.name}`
      files.current.set(id, f)
      let previewUrl: string | undefined
      if (f.type.startsWith('image/') && typeof URL.createObjectURL === 'function') {
        previewUrl = URL.createObjectURL(f)
        urls.current.set(id, previewUrl)
      }
      return { id, name: f.name, size: f.size, status: 'queued' as const, progress: 0, previewUrl }
    })
    setItems((l) => [...l, ...added])
    return added.map((a) => a.id)
  }, [])
  const cancel = useCallback(
    (id: string) => {
      aborts.current.get(id)?.abort()
      patch(id, { status: 'canceled', progress: 0 })
    },
    [patch],
  )
  const retry = useCallback((id: string) => patch(id, { status: 'queued', progress: 0, error: undefined }), [patch])
  const remove = useCallback((id: string) => {
    aborts.current.get(id)?.abort()
    files.current.delete(id)
    const u = urls.current.get(id)
    if (u) URL.revokeObjectURL(u)
    urls.current.delete(id)
    setItems((l) => l.filter((it) => it.id !== id))
  }, [])
  const clear = useCallback(() => setItems((l) => l.filter((it) => it.status === 'uploading' || it.status === 'queued')), [])

  return {
    items,
    add,
    cancel,
    retry,
    remove,
    /** Drops finished, failed and canceled files from the list. */
    clear,
    /** All done (and at least one file). */
    isDone: items.length > 0 && items.every((i) => i.status === 'done'),
    dropzoneProps: { items, onFiles: add, onCancel: cancel, onRetry: retry, onRemove: remove },
  }
}

/** An UploadFn that POSTs multipart form data with real progress (XMLHttpRequest); resolves with the response's `url` field if it has one. */
export function xhrUpload(url: string, { field = 'file', headers = {}, data = {} }: { field?: string; headers?: Record<string, string>; data?: Record<string, string> } = {}): UploadFn {
  return (file, { onProgress, signal }) =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      xhr.open('POST', url)
      Object.entries(headers).forEach(([k, v]) => xhr.setRequestHeader(k, v))
      xhr.upload.onprogress = (e) => e.lengthComputable && onProgress((e.loaded / e.total) * 100)
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve((JSON.parse(xhr.responseText) as { url?: string }).url)
          } catch {
            resolve()
          }
        } else reject(new Error(`${xhr.status} ${xhr.statusText}`.trim()))
      }
      xhr.onerror = () => reject(new Error('Network error'))
      signal.addEventListener('abort', () => xhr.abort())
      const body = new FormData()
      Object.entries(data).forEach(([k, v]) => body.append(k, v))
      body.append(field, file)
      xhr.send(body)
    })
}
