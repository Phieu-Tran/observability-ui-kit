import { useMemo, useState } from 'react'
import { Button } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { artwork } from '../_demo/art'
import { sampleAudioUrl } from '../_demo/media'
import { FileIcon } from '../file-icon/component'
import { FilePreview, previewKind, type PreviewFile } from './component'

function Gallery() {
  const files = useMemo<PreviewFile[]>(
    () => [
      { id: '1', name: 'Hanoi office.svg', url: artwork(1, 1600, 1000), type: 'image/svg+xml', size: 182_000 },
      { id: '2', name: 'README.md', url: '', size: 2_300, text: '# Acme SDK\n\nInstall with `npm install acme-sdk`, then:\n\n```ts\nimport { Acme } from "acme-sdk"\nconst acme = new Acme({ key: process.env.ACME_KEY })\n```\n\n- Typed client\n- Retries with backoff' },
      { id: '3', name: 'deploy.yaml', url: '', size: 640, text: 'replicas: 3\nimage: acme/api:2.4.0\nresources:\n  cpu: 500m\n  memory: 1Gi\n' },
      { id: '4', name: 'Standup notes.wav', url: sampleAudioUrl(6), type: 'audio/wav', size: 264_000 },
      { id: '5', name: 'Q3 report.pdf', url: 'data:application/pdf;base64,JVBERi0xLjQKJcOkw7zDtsOfCjEgMCBvYmoKPDwvVHlwZS9DYXRhbG9nL1BhZ2VzIDIgMCBSPj4KZW5kb2JqCjIgMCBvYmoKPDwvVHlwZS9QYWdlcy9LaWRzWzMgMCBSXS9Db3VudCAxPj4KZW5kb2JqCjMgMCBvYmoKPDwvVHlwZS9QYWdlL1BhcmVudCAyIDAgUi9NZWRpYUJveFswIDAgNTk1IDg0Ml0vQ29udGVudHMgNCAwIFIvUmVzb3VyY2VzPDwvRm9udDw8L0YxIDUgMCBSPj4+Pj4+CmVuZG9iago0IDAgb2JqCjw8L0xlbmd0aCA1NT4+c3RyZWFtCkJUIC9GMSAyNCBUZiA3MiA3NjAgVGQgKFEzIHJlcG9ydDogcmV2ZW51ZSArMTglKSBUaiBFVAplbmRzdHJlYW0KZW5kb2JqCjUgMCBvYmoKPDwvVHlwZS9Gb250L1N1YnR5cGUvVHlwZTEvQmFzZUZvbnQvSGVsdmV0aWNhPj4KZW5kb2JqCnRyYWlsZXIKPDwvUm9vdCAxIDAgUj4+CiUlRU9G', type: 'application/pdf', size: 1_200 },
      { id: '6', name: 'archive.zip', url: 'data:application/zip;base64,UEsFBgAAAAAAAAAAAAAAAAAAAAAAAA==', size: 22 },
    ],
    [],
  )
  const [index, setIndex] = useState<number | null>(null)
  return (
    <>
      <ul className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3">
        {files.map((f, i) => (
          <li key={f.id}>
            <Button variant="secondary" className="h-auto w-full justify-start gap-3 py-2" onPress={() => setIndex(i)}>
              <FileIcon name={f.name} size="sm" />
              <span className="flex min-w-0 flex-col items-start">
                <span className="max-w-full truncate text-sm">{f.name}</span>
                <span className="text-xs text-muted">{previewKind(f)}</span>
              </span>
            </Button>
          </li>
        ))}
      </ul>
      <FilePreview files={files} index={index} onIndexChange={setIndex} />
    </>
  )
}

function Single() {
  const [open, setOpen] = useState<number | null>(null)
  const file: PreviewFile = { id: 'a', name: 'Receipt.svg', url: artwork(4, 900, 1200), type: 'image/svg+xml', size: 48_000 }
  return (
    <>
      <Button variant="secondary" onPress={() => setOpen(0)}>
        <FileIcon name={file.name} size="sm" /> Receipt.svg
      </Button>
      <FilePreview files={[file]} index={open} onIndexChange={setOpen} actions={() => <Button size="sm" variant="ghost">Share</Button>} />
    </>
  )
}

export const doc: CompositeDoc = {
  slug: 'file-preview',
  name: 'FilePreview',
  group: 'Data display',
  description: 'Opens a file in a large dialog and shows what the browser can: images with zoom, PDFs, video and audio, Markdown, code and text; anything else gets its icon and Download. ← → go through the files of a folder.',
  covers: ['Google Drive / Dropbox preview', 'AntD Image preview group', 'attachment viewers in mail and chat'],
  builtFrom: ['Modal', 'Button', 'MediaPlayer', 'MarkdownView', 'CodeBlock', 'FileIcon'],
  props: [
    {
      component: 'FilePreview',
      rows: [
        { name: 'files', type: '{ id, name, url, type?, size?, text? }[]', description: 'The files to step through; give `text` when you have the content already.' },
        { name: 'index / onIndexChange', type: 'number | null', description: 'Open file, or null for closed.' },
        { name: 'onDownload', type: '(file) => void', description: 'Default downloads the URL.' },
        { name: 'actions', type: '(file) => ReactNode', description: 'Extra header buttons (Share, Delete).' },
        { name: 'previewKind(file)', type: '"image" | "pdf" | "video" | "audio" | "markdown" | "code" | "text" | "none"', description: 'What the preview will show.' },
      ],
    },
  ],
  a11y: ['A modal dialog named by the file; ← → move between files outside sliders and players; prev / next and download are named buttons.', 'Images use the file name as alt text; give a better description where you have one.'],
  demos: [
    { title: 'Folder of files', description: 'Open any file, then use ← → or the side buttons.', Demo: Gallery },
    { title: 'One attachment', Demo: Single },
  ],
}
