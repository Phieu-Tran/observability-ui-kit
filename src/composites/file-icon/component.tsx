'use client'

import type { ComponentType } from 'react'
import { File, FileCode, FileText, FileZipper, Folder, Picture, Video, MusicNote, FileLetterX, FileLetterW, FileLetterP } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

type Kind = 'folder' | 'pdf' | 'sheet' | 'doc' | 'slides' | 'image' | 'video' | 'audio' | 'archive' | 'code' | 'text' | 'file'

const KIND_OF: Record<string, Kind> = {
  pdf: 'pdf',
  xls: 'sheet', xlsx: 'sheet', csv: 'sheet', numbers: 'sheet',
  doc: 'doc', docx: 'doc', pages: 'doc', rtf: 'doc',
  ppt: 'slides', pptx: 'slides', key: 'slides',
  png: 'image', jpg: 'image', jpeg: 'image', gif: 'image', svg: 'image', webp: 'image', avif: 'image',
  mp4: 'video', mov: 'video', webm: 'video',
  mp3: 'audio', wav: 'audio', flac: 'audio',
  zip: 'archive', gz: 'archive', tar: 'archive', '7z': 'archive', rar: 'archive',
  ts: 'code', tsx: 'code', js: 'code', jsx: 'code', json: 'code', yml: 'code', yaml: 'code', sql: 'code', py: 'code', go: 'code', sh: 'code',
  txt: 'text', md: 'text', log: 'text',
}

// Semantic tones where the meaning matches (danger = PDF red is the convention), palette slots otherwise.
const LOOK: Record<Kind, { icon: ComponentType<{ className?: string }>; color: string; label: string }> = {
  folder: { icon: Folder, color: 'var(--warning)', label: 'Folder' },
  pdf: { icon: FileText, color: 'var(--danger)', label: 'PDF document' },
  sheet: { icon: FileLetterX, color: 'var(--success)', label: 'Spreadsheet' },
  doc: { icon: FileLetterW, color: 'var(--accent)', label: 'Document' },
  slides: { icon: FileLetterP, color: 'var(--chart-2)', label: 'Presentation' },
  image: { icon: Picture, color: 'var(--chart-5)', label: 'Image' },
  video: { icon: Video, color: 'var(--chart-7)', label: 'Video' },
  audio: { icon: MusicNote, color: 'var(--chart-3)', label: 'Audio' },
  archive: { icon: FileZipper, color: 'var(--muted)', label: 'Archive' },
  code: { icon: FileCode, color: 'var(--chart-7)', label: 'Code' },
  text: { icon: FileText, color: 'var(--muted)', label: 'Text file' },
  file: { icon: File, color: 'var(--muted)', label: 'File' },
}

/** File kind for a name like "report.pdf" (folders: pass isFolder). */
export function fileKind(name: string, isFolder = false): Kind {
  if (isFolder) return 'folder'
  const ext = name.includes('.') ? name.split('.').pop()!.toLowerCase() : ''
  return KIND_OF[ext] ?? 'file'
}

export interface FileIconProps extends DomProps {
  /** File name; the extension picks icon, colour and badge. */
  name: string
  isFolder?: boolean
  size?: 'sm' | 'md' | 'lg'
  /** Show the extension as a badge on the tile. */
  showExtension?: boolean
  /** Expose the kind to assistive tech ("PDF document"); default decorative. */
  labelled?: boolean
  className?: string
}

const SIZES = { sm: 'size-8 rounded-lg [&>svg]:size-4', md: 'size-10 rounded-xl [&>svg]:size-5', lg: 'size-14 rounded-2xl [&>svg]:size-7' }

/** An icon tile for a file type (Tabler file icons): icon and tint from the extension, optional extension badge. */
export function FileIcon({ name, isFolder, size = 'md', showExtension = true, labelled, className, ...rest }: FileIconProps) {
  const kind = fileKind(name, isFolder)
  const { t } = useKitI18n()
  const { icon: Icon, color } = LOOK[kind]
  const label = t(`file.${kind}`)
  const ext = !isFolder && name.includes('.') ? name.split('.').pop()!.toUpperCase() : ''
  return (
    <span {...rest}
      role={labelled ? 'img' : undefined}
      aria-label={labelled ? label : undefined}
      aria-hidden={labelled ? undefined : true}
      className={`relative inline-flex shrink-0 items-center justify-center ${SIZES[size]} ${className ?? ''}`}
      style={{ background: `color-mix(in oklch, ${color} 14%, transparent)`, color, ...rest.style }}
    >
      <Icon />
      {showExtension && ext && size !== 'sm' && (
        <span className="absolute -end-1.5 -bottom-1 rounded-md bg-surface px-1 text-[9px] leading-4 font-bold tracking-wide shadow-sm ring-1 ring-separator" style={{ color }}>
          {ext.slice(0, 4)}
        </span>
      )}
    </span>
  )
}
