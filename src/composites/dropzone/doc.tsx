import { useEffect, useState } from 'react'
import { toast } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { Dropzone, useUploads, type UploadFn, type UploadItem } from './component'

function Simulated() {
  const [items, setItems] = useState<UploadItem[]>([
    { id: 'a', name: 'invoice-0412.pdf', size: 248_000, status: 'done' },
    { id: 'b', name: 'screenshot.png', size: 1_820_000, status: 'uploading', progress: 35 },
    { id: 'c', name: 'archive.zip', size: 12_400_000, status: 'error', error: 'Server rejected the file (413)' },
  ])
  useEffect(() => {
    const t = setInterval(() => {
      setItems((list) =>
        list.map((it) => (it.status === 'uploading' ? { ...it, progress: Math.min(100, (it.progress ?? 0) + 8), status: (it.progress ?? 0) + 8 >= 100 ? 'done' : 'uploading' } : it)),
      )
    }, 400)
    return () => clearInterval(t)
  }, [])
  return (
    <Dropzone
      accept="image/*,.pdf"
      maxSize={5 * 1024 * 1024}
      items={items}
      onRemove={(id) => setItems((l) => l.filter((i) => i.id !== id))}
      onFiles={(files) => setItems((l) => [...l, ...files.map((f, i) => ({ id: `${Date.now()}-${i}`, name: f.name, size: f.size, status: 'uploading' as const, progress: 0 }))])}
      onReject={(r) => r.forEach((x) => toast.danger(`${x.file.name}: ${x.reason}`))}
    />
  )
}

/** Pretends to send a file: progress over ~2 s, and files named "fail…" are refused. */
const fakeUpload: UploadFn = (file, { onProgress, signal }) =>
  new Promise((resolve, reject) => {
    let p = 0
    const timer = setInterval(() => {
      p += 10 + Math.random() * 15
      onProgress(p)
      if (p >= 100) {
        clearInterval(timer)
        if (file.name.toLowerCase().startsWith('fail')) reject(new Error('The server refused the file (413).'))
        else resolve()
      }
    }, 250)
    signal.addEventListener('abort', () => clearInterval(timer))
  })

function Queue() {
  const up = useUploads(fakeUpload, { concurrency: 2 })
  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      <Dropzone accept="image/*,.pdf,.zip" maxFiles={6} maxSize={20 * 1024 * 1024} {...up.dropzoneProps} onReject={(r) => r.forEach((x) => toast.danger(`${x.file.name}: ${x.reason}`))} />
      <p className="text-xs text-muted">Two files upload at a time; the rest wait. A file whose name starts with “fail” fails, so you can try Retry.</p>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'dropzone',
  name: 'Dropzone / Upload',
  group: 'Inputs & feedback',
  description: 'Drag-and-drop or browse, with type, size and count checks, and a file list with thumbnails, progress, cancel, retry and remove. `useUploads(upload)` runs the queue (a few files at a time) and `xhrUpload(url)` sends files with real progress.',
  covers: ['AntD Upload', 'AntD Upload.Dragger', 'Tabler dropzone'],
  builtFrom: ['Button', 'ProgressBar', 'CloseButton', 'Label', 'toast'],
  props: [
    {
      component: 'Dropzone',
      rows: [
        { name: 'accept', type: 'string', description: 'MIME types / extensions, like <input accept>.' },
        { name: 'multiple', type: 'boolean', default: 'true', description: 'Allow several files.' },
        { name: 'maxSize', type: 'number', description: 'Bytes per file.' },
        { name: 'onFiles / onReject', type: '(files) => void / (rejected) => void', description: 'Validated and rejected files.' },
        { name: 'items / onRemove', type: 'UploadItem[] / (id) => void', description: 'List with queued / uploading / done / error / canceled state and an optional thumbnail.' },
        { name: 'onRetry / onCancel', type: '(id) => void', description: 'Retry on failed and canceled files, Cancel while uploading or waiting.' },
        { name: 'maxFiles', type: 'number', description: 'Most files in the list; extra ones are rejected with a reason.' },
        { name: 'compact', type: 'boolean', default: 'false', description: 'One-line zone for a form row or a side panel.' },
        { name: 'label / hint', type: 'string / ReactNode', description: 'Visible label and helper text.' },
        { name: 'isDisabled', type: 'boolean', default: 'false', description: 'Disable drop and browse.' },
      ],
    },
    {
      component: 'useUploads(upload, { concurrency })',
      rows: [
        { name: 'upload', type: '(file, { onProgress, signal }) => Promise', description: 'Sends one file. Report 0–100 with onProgress; stop when signal aborts.' },
        { name: 'concurrency', type: 'number', default: '3', description: 'Files sent at once; the rest wait as "queued".' },
        { name: 'returns', type: '{ items, add, cancel, retry, remove, clear, isDone, dropzoneProps }', description: 'Spread dropzoneProps on Dropzone.' },
        { name: 'xhrUpload(url, { field, headers, data })', type: 'UploadFn', description: 'Multipart POST with real progress; resolves with the response JSON url.' },
      ],
    },
  ],
    a11y: ['Keyboard users use the “Browse files” button; drag-and-drop is an enhancement.', 'Each progress bar and remove button names its file.'],
  demos: [
    { title: 'Upload queue with useUploads', description: 'Real files from your computer; nothing leaves the browser.', Demo: Queue },
    { title: 'With upload list', description: 'The second file finishes uploading in the demo.', Demo: () => <div className="w-full max-w-lg"><Simulated /></div> },
    { title: 'Single image, disabled', Demo: () => <div className="w-full max-w-lg"><Dropzone accept="image/*" multiple={false} isDisabled label="Avatar" /></div> },
    { title: 'Compact', Demo: () => <div className="w-full max-w-lg"><Dropzone compact label="Attachments" /></div> },
  ],
}
