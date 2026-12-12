'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button, Modal, Spinner } from '@heroui/react'
import { ArrowDownToLine, ChevronLeft, ChevronRight, MagnifierMinus, MagnifierPlus } from '@gravity-ui/icons'
import { CodeBlock } from '../code-block/component'
import { formatBytes } from '../dropzone/component'
import { FileIcon, fileKind } from '../file-icon/component'
import { MarkdownView } from '../markdown-view/component'
import { MediaPlayer } from '../media-player/component'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface PreviewFile {
  id: string
  name: string
  /** Where the file is (an object URL for local files). */
  url: string
  /** MIME type; default from the extension. */
  type?: string
  size?: number
  /** Text content, when you already have it (otherwise text files are fetched from `url`). */
  text?: string
}

export type PreviewKind = 'image' | 'pdf' | 'video' | 'audio' | 'markdown' | 'code' | 'text' | 'none'

const CODE = /\.(js|jsx|ts|tsx|json|ya?ml|toml|css|scss|html|xml|sh|py|go|rs|java|rb|php|sql|c|cpp|h|cs|kt|swift|ini|env|dockerfile)$/i

/** What the preview can show for a file. */
export function previewKind(f: Pick<PreviewFile, 'name' | 'type'>): PreviewKind {
  const type = f.type ?? ''
  const name = f.name.toLowerCase()
  if (type.startsWith('image/') || fileKind(name) === 'image') return 'image'
  if (type === 'application/pdf' || name.endsWith('.pdf')) return 'pdf'
  if (type.startsWith('video/') || fileKind(name) === 'video') return 'video'
  if (type.startsWith('audio/') || fileKind(name) === 'audio') return 'audio'
  if (name.endsWith('.md') || name.endsWith('.markdown') || type === 'text/markdown') return 'markdown'
  if (CODE.test(name)) return 'code'
  if (type.startsWith('text/') || /\.(txt|log|csv|tsv)$/i.test(name)) return 'text'
  return 'none'
}

function TextBody({ file, kind }: { file: PreviewFile; kind: 'markdown' | 'code' | 'text' }) {
  const { t } = useKitI18n()
  const [text, setText] = useState<string | null>(file.text ?? null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (file.text !== undefined) return setText(file.text)
    let live = true
    setText(null)
    setFailed(false)
    fetch(file.url)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((s) => live && setText(s.length > 500_000 ? `${s.slice(0, 500_000)}\n…` : s))
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [file.url, file.text])
  if (failed) return <p className="p-6 text-sm text-danger">{t('preview.loadFailed')}</p>
  if (text === null) return <Spinner className="m-auto" aria-label={t('common.loading')} />
  if (kind === 'markdown') return <MarkdownView className="mx-auto w-full max-w-3xl p-6">{text}</MarkdownView>
  return <CodeBlock className="m-4" code={text} language={kind === 'code' ? (file.name.split('.').pop() ?? undefined) : undefined} showLineNumbers maxHeight={10000} />
}

function ImageBody({ file }: { file: PreviewFile }) {
  const { t } = useKitI18n()
  const [zoom, setZoom] = useState<number | 'fit'>('fit')
  useEffect(() => setZoom('fit'), [file.url])
  const z = zoom === 'fit' ? 1 : zoom
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 overflow-auto">
        <img
          src={file.url}
          alt={file.name}
          className={zoom === 'fit' ? 'm-auto max-h-full max-w-full object-contain' : 'm-auto max-w-none'}
          style={zoom === 'fit' ? undefined : { width: `${z * 100}%` }}
          onDoubleClick={() => setZoom((v) => (v === 'fit' ? 2 : 'fit'))}
        />
      </div>
      <div className="absolute bottom-3 start-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-overlay p-1 shadow-overlay rtl:translate-x-1/2">
        <Button size="sm" variant="ghost" isIconOnly aria-label={t('preview.zoomOut')} isDisabled={zoom === 'fit'} onPress={() => setZoom((v) => (v === 'fit' || v <= 1.25 ? 'fit' : v - 0.5))}>
          <MagnifierMinus />
        </Button>
        <Button size="sm" variant="ghost" className="min-w-16 tabular-nums" onPress={() => setZoom('fit')} aria-label={t('preview.fit')}>
          {zoom === 'fit' ? t('preview.fitShort') : `${Math.round(z * 100)}%`}
        </Button>
        <Button size="sm" variant="ghost" isIconOnly aria-label={t('preview.zoomIn')} isDisabled={zoom !== 'fit' && zoom >= 4} onPress={() => setZoom((v) => (v === 'fit' ? 1.5 : Math.min(4, v + 0.5)))}>
          <MagnifierPlus />
        </Button>
      </div>
    </div>
  )
}

export interface FilePreviewProps extends DomProps {
  files: PreviewFile[]
  /** Which file is open; null closes the preview. */
  index: number | null
  onIndexChange: (index: number | null) => void
  /** Called by the Download button; default opens the file's URL as a download. */
  onDownload?: (file: PreviewFile) => void
  /** Extra buttons in the header (Share, Delete). */
  actions?: (file: PreviewFile) => ReactNode
}

/**
 * Opens a file in a large dialog and shows what the browser can: images (zoom), PDFs, video and audio (MediaPlayer),
 * Markdown, code and text; anything else gets its icon and a Download button. ← → go through the files.
 */
export function FilePreview({ files, index, onIndexChange, onDownload, actions, ...rest }: FilePreviewProps) {
  const { t } = useKitI18n()
  const file = index !== null ? files[index] : undefined
  const kind = file ? previewKind(file) : 'none'
  const go = (d: number) => index !== null && files.length > 1 && onIndexChange((index + d + files.length) % files.length)
  // ← → anywhere in the open preview, except where those keys already mean something (sliders, menus, players).
  const goRef = useRef(go)
  goRef.current = go
  useEffect(() => {
    if (index === null) return
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (e.defaultPrevented || target?.closest('[role="slider"], [role="menu"], input, textarea, video, audio, [role="group"][aria-keyshortcuts]')) return
      const rtl = getComputedStyle(document.documentElement).direction === 'rtl'
      if (e.key === 'ArrowRight') goRef.current(rtl ? -1 : 1)
      else if (e.key === 'ArrowLeft') goRef.current(rtl ? 1 : -1)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [index])
  const download = (f: PreviewFile) => {
    if (onDownload) return onDownload(f)
    const a = document.createElement('a')
    a.href = f.url
    a.download = f.name
    a.rel = 'noopener'
    document.body.appendChild(a)
    a.click()
    a.remove()
  }

  return (
    <Modal>
      <Modal.Backdrop isOpen={file !== undefined} onOpenChange={(o) => !o && onIndexChange(null)}>
        <Modal.Container size="full" className="sm:p-6">
          <Modal.Dialog
            {...rest}
            aria-label={file?.name}
            className="flex h-full max-h-none flex-col gap-0 overflow-hidden p-0 sm:rounded-3xl"
          >
            {file && (
              <div className="flex min-h-0 flex-1 flex-col">
                <Modal.Header className="flex flex-row items-center gap-3 border-b border-separator px-4 py-3">
                  <FileIcon name={file.name} size="sm" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Modal.Heading className="truncate text-sm font-semibold">{file.name}</Modal.Heading>
                    <span className="text-xs text-muted">
                      {[file.size !== undefined && formatBytes(file.size), files.length > 1 && t('preview.position', { n: (index ?? 0) + 1, total: files.length })].filter(Boolean).join(' · ')}
                    </span>
                  </div>
                  {actions?.(file)}
                  <Button size="sm" variant="secondary" onPress={() => download(file)}>
                    <ArrowDownToLine />
                    <span className="max-sm:sr-only">{t('preview.download')}</span>
                  </Button>
                  <Modal.CloseTrigger className="static" />
                </Modal.Header>
                <div className="relative flex min-h-0 flex-1 flex-col overflow-auto bg-surface-secondary">
                  {kind === 'image' && <ImageBody file={file} />}
                  {kind === 'pdf' && <iframe src={file.url} title={file.name} className="min-h-0 w-full flex-1 border-0 bg-surface" />}
                  {(kind === 'video' || kind === 'audio') && (
                    <div className="m-auto w-full max-w-4xl p-4">
                      <MediaPlayer key={file.url} src={file.url} kind={kind} title={file.name} />
                    </div>
                  )}
                  {(kind === 'markdown' || kind === 'code' || kind === 'text') && <TextBody key={file.url} file={file} kind={kind} />}
                  {kind === 'none' && (
                    <div className="m-auto flex flex-col items-center gap-3 p-8 text-center">
                      <FileIcon name={file.name} size="lg" />
                      <p className="text-sm font-medium">{t('preview.none')}</p>
                      <Button size="sm" onPress={() => download(file)}>
                        <ArrowDownToLine />
                        {t('preview.download')}
                      </Button>
                    </div>
                  )}
                  {files.length > 1 && (
                    <>
                      <Button isIconOnly variant="secondary" aria-label={t('preview.previous')} onPress={() => go(-1)} className="absolute start-3 top-1/2 -translate-y-1/2 shadow-overlay max-sm:top-auto max-sm:bottom-3 max-sm:translate-y-0">
                        <ChevronLeft className="rtl:rotate-180" />
                      </Button>
                      <Button isIconOnly variant="secondary" aria-label={t('preview.next')} onPress={() => go(1)} className="absolute end-3 top-1/2 -translate-y-1/2 shadow-overlay max-sm:top-auto max-sm:bottom-3 max-sm:translate-y-0">
                        <ChevronRight className="rtl:rotate-180" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            )}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}
