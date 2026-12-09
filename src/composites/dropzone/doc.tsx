import { useEffect, useState } from 'react'
import { toast } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { Dropzone, type UploadItem } from './component'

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

export const doc: CompositeDoc = {
  slug: 'dropzone',
  name: 'Dropzone / Upload',
  group: 'Inputs & feedback',
  description: 'Drag-and-drop or browse, with type and size validation, a file list with progress, error and remove. Upload transport stays with the caller.',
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
        { name: 'items / onRemove', type: 'UploadItem[] / (id) => void', description: 'List with uploading/done/error state.' },
        { name: 'label / hint', type: 'string / ReactNode', description: 'Visible label and helper text.' },
        { name: 'isDisabled', type: 'boolean', default: 'false', description: 'Disable drop and browse.' },
      ],
    },
  ],
  a11y: ['Keyboard users use the “Browse files” button; drag-and-drop is an enhancement.', 'Each progress bar and remove button names its file.'],
  demos: [
    { title: 'With upload list', description: 'The second file finishes uploading in the demo.', Demo: () => <div className="w-full max-w-lg"><Simulated /></div> },
    { title: 'Single image, disabled', Demo: () => <div className="w-full max-w-lg"><Dropzone accept="image/*" multiple={false} isDisabled label="Avatar" /></div> },
  ],
}
