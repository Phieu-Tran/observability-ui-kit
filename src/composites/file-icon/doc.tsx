import type { CompositeDoc } from '../types'
import { FileIcon } from './component'

const NAMES = ['Q4-report.pdf', 'metrics.xlsx', 'Runbook.docx', 'Pitch.pptx', 'screenshot.png', 'demo.mp4', 'podcast.mp3', 'logs.zip', 'app.tsx', 'README.md', 'unknown.bin']

export const doc: CompositeDoc = {
  slug: 'file-icon',
  name: 'FileIcon',
  group: 'Data display',
  description: 'An icon tile for a file: the extension picks the icon, the tint and an extension badge. Folders, documents, sheets, slides, media, archives and code.',
  covers: ['Tabler file icons', 'AntD Upload list icons'],
  builtFrom: ['@gravity-ui/icons', 'semantic and chart palette tokens'],
  props: [
    {
      component: 'FileIcon',
      rows: [
        { name: 'name', type: 'string', description: 'File name; the extension decides the look.' },
        { name: 'isFolder', type: 'boolean', default: 'false', description: 'Folder icon.' },
        { name: 'size', type: '"sm" | "md" | "lg"', default: '"md"', description: '32, 40 or 56 px.' },
        { name: 'showExtension', type: 'boolean', default: 'true', description: 'Badge with the extension (not at sm).' },
        { name: 'labelled', type: 'boolean', default: 'false', description: 'Announce the kind ("PDF document") instead of hiding it.' },
      ],
    },
    { component: 'fileKind', rows: [{ name: 'fileKind(name, isFolder?)', type: 'Kind', description: 'The kind for a name, for sorting or filtering.' }] },
  ],
  a11y: ['Decorative next to the file name by default; set labelled when the icon stands alone.'],
  demos: [
    {
      title: 'By extension',
      Demo: () => (
        <ul className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
          <li className="flex items-center gap-3">
            <FileIcon name="Design" isFolder />
            <span className="text-sm">Design</span>
          </li>
          {NAMES.map((n) => (
            <li key={n} className="flex items-center gap-3">
              <FileIcon name={n} />
              <span className="truncate text-sm">{n}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      title: 'Sizes',
      Demo: () => (
        <div className="flex items-end gap-4">
          <FileIcon name="a.pdf" size="sm" />
          <FileIcon name="a.pdf" size="md" />
          <FileIcon name="a.pdf" size="lg" labelled />
        </div>
      ),
    },
  ],
}
