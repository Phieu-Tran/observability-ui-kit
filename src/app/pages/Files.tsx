import { useMemo, useState } from 'react'
import { Breadcrumbs, Button, Card, Dropdown, Label, Table, ToggleButton, ToggleButtonGroup, toast } from '@heroui/react'
import { ArrowDownToLine, EllipsisVertical, Eye, LayoutCells, LayoutList, Link as LinkIcon, Picture, TrashBin } from '@gravity-ui/icons'
import { artwork, PHOTOS } from '../../composites/_demo/art'
import { SAMPLE_PDF } from '../../composites/_demo/media'
import { ContextMenu, type ContextMenuEntry } from '../../composites/context-menu/component'
import { Dropzone, formatBytes, useUploads, type UploadFn } from '../../composites/dropzone/component'
import { FilePreview, type PreviewFile } from '../../composites/file-preview/component'
import { FileIcon } from '../../composites/file-icon/component'
import { Gallery } from '../../blocks/gallery/component'
import { Statistic } from '../../composites/statistic/component'
import { PageHeader } from '../../blocks/page-header/component'
import { NOW, relative } from '../data/seed'
import { files as seed, type FileItem } from '../data/workspace'
import { AppLayout } from '../layout/AppLayout'


/** What the preview shows for a file: real content where the demo has it, the file name otherwise. */
const RUNBOOK = `# Billing runbook

## When payments fail

1. Check the **payments-api** error rate on the overview.
2. Look for \`card_declined\` spikes in the logs.
3. Page the payments on-call if more than 2% of charges fail for 10 minutes.

| Signal | Threshold |
| --- | ---: |
| Error rate | 2% |
| p95 latency | 800 ms |`

type DriveFile = FileItem & { url?: string; text?: string; type?: string }

const contentOf = (f: DriveFile): PreviewFile => ({
  id: f.id,
  name: f.name,
  size: f.size,
  type: f.type,
  url: f.url ?? (f.kind === 'image' ? artwork(5, 1600, 1000) : f.kind === 'pdf' ? SAMPLE_PDF : ''),
  text: f.text,
})

/** Pretends to upload: progress over about two seconds. */
const fakeUpload: UploadFn = (_file, { onProgress, signal }) =>
  new Promise((resolve) => {
    let p = 0
    const id = setInterval(() => {
      p += 15
      onProgress(p)
      if (p >= 100) {
        clearInterval(id)
        resolve()
      }
    }, 280)
    signal.addEventListener('abort', () => clearInterval(id))
  })

function RowMenu({ f, onDelete }: { f: FileItem; onDelete: () => void }) {
  return (
    <Dropdown>
      <Button isIconOnly size="sm" variant="ghost" aria-label={`Actions for ${f.name}`}>
        <EllipsisVertical />
      </Button>
      <Dropdown.Popover placement="bottom end">
        <Dropdown.Menu aria-label={`Actions for ${f.name}`} onAction={(k) => (k === 'delete' ? onDelete() : toast(`${String(k)}: ${f.name}`))}>
          <Dropdown.Item id="Download" textValue="Download">
            <Label>Download</Label>
          </Dropdown.Item>
          <Dropdown.Item id="Share" textValue="Share">
            <Label>Share link</Label>
          </Dropdown.Item>
          <Dropdown.Item id="delete" textValue="Delete" variant="danger">
            <Label>Delete</Label>
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  )
}

/** File manager: breadcrumbs, storage stats, list/grid toggle, upload with progress. */
export function Files() {
  const [list, setList] = useState<DriveFile[]>(() => [...seed, { id: 'f8', name: 'Runbook-billing.md', kind: 'doc', size: RUNBOOK.length, modified: new Date(NOW.getTime() - 3600000 * 30), owner: 'Huy Le', text: RUNBOOK }])
  const [view, setView] = useState('list')
  const [open, setOpen] = useState<number | null>(null)
  const viewable = useMemo(() => list.filter((f) => f.kind !== 'folder'), [list])
  const preview = (id: string) => {
    const i = viewable.findIndex((f) => f.id === id)
    if (i >= 0) setOpen(i)
  }
  const remove = (id: string) => setList((l) => l.filter((x) => x.id !== id))
  // Uploads run a queue; a finished file joins the list with a local URL, so it can be previewed at once.
  const up = useUploads(async (file, opts) => {
    await fakeUpload(file, opts)
    setList((l) => [{ id: `n${Date.now()}-${file.name}`, name: file.name, kind: file.type.startsWith('image/') ? 'image' : file.type === 'application/pdf' ? 'pdf' : 'doc', size: file.size, modified: new Date(), owner: 'Mai Tran', url: URL.createObjectURL(file), type: file.type }, ...l])
  })
  const menu = (target: HTMLElement): ContextMenuEntry[] => {
    const id = target.closest('[role="row"], [data-file-id]')?.querySelector<HTMLElement>('[data-file-id]')?.dataset.fileId ?? target.closest<HTMLElement>('[data-file-id]')?.dataset.fileId
    const f = list.find((x) => x.id === id)
    if (!f) return []
    return [
      ...(f.kind === 'folder' ? [{ id: `open:${f.id}`, label: 'Open folder' }] : [{ id: `preview:${f.id}`, label: 'Preview', icon: <Eye />, shortcut: 'Enter' }]),
      { id: `download:${f.id}`, label: 'Download', icon: <ArrowDownToLine />, isDisabled: f.kind === 'folder' },
      { id: `share:${f.id}`, label: 'Copy share link', icon: <LinkIcon /> },
      'separator',
      { id: `delete:${f.id}`, label: 'Delete', icon: <TrashBin />, danger: true, shortcut: 'Del' },
    ]
  }
  const onMenu = (key: string) => {
    const [action, id] = key.split(':')
    const f = list.find((x) => x.id === id)
    if (!f) return
    if (action === 'preview') preview(id)
    else if (action === 'delete') {
      remove(id)
      toast(`${f.name} deleted`)
    } else toast(`${action}: ${f.name}`)
  }
  const used = list.reduce((a, f) => a + (f.size ?? 0), 0)
  return (
    <AppLayout crumbs={[{ label: 'Workspace' }, { label: 'Files' }]}>
      <PageHeader
        pretitle="Workspace"
        title="Files"
        actions={
          <ToggleButtonGroup aria-label="View" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[view]} onSelectionChange={(k) => setView(String([...k][0]))}>
            <ToggleButton id="list" isIconOnly aria-label="List view">
              <LayoutList />
            </ToggleButton>
            <ToggleButton id="grid" isIconOnly aria-label="Grid view">
              <ToggleButtonGroup.Separator />
              <LayoutCells />
            </ToggleButton>
            <ToggleButton id="gallery" isIconOnly aria-label="Gallery view">
              <ToggleButtonGroup.Separator />
              <Picture />
            </ToggleButton>
          </ToggleButtonGroup>
        }
      >
        <Breadcrumbs>
          <Breadcrumbs.Item href="/files">My drive</Breadcrumbs.Item>
          <Breadcrumbs.Item>Shared with team</Breadcrumbs.Item>
        </Breadcrumbs>
      </PageHeader>
      <div className="grid gap-4 xl:grid-cols-[1fr_20rem]">
        <Card>
          <ContextMenu aria-label="File actions" items={menu} onAction={onMenu} isDisabled={view === 'gallery'}>
          <Card.Content>
            <p className="mb-3 text-xs text-muted">Open a file to preview it. Right-click (or Shift + F10) for more.</p>
            {view === 'list' ? (
              <Table variant="secondary">
                <Table.ScrollContainer>
                  <Table.Content aria-label="Files" className="min-w-[560px]" onRowAction={(k) => preview(String(k))}>
                    <Table.Header>
                      <Table.Column isRowHeader>Name</Table.Column>
                      <Table.Column>Owner</Table.Column>
                      <Table.Column>Modified</Table.Column>
                      <Table.Column className="text-end">Size</Table.Column>
                      <Table.Column>
                        <span className="sr-only">Actions</span>
                      </Table.Column>
                    </Table.Header>
                    <Table.Body>
                      {list.map((f) => {
                        return (
                          <Table.Row key={f.id} id={f.id}>
                            <Table.Cell>
                              <span className="flex items-center gap-3" data-file-id={f.id}>
                                <FileIcon name={f.name} isFolder={f.kind === 'folder'} size="sm" />
                                {f.name}
                              </span>
                            </Table.Cell>
                            <Table.Cell className="text-sm">{f.owner}</Table.Cell>
                            <Table.Cell className="text-sm text-muted">{relative(f.modified)}</Table.Cell>
                            <Table.Cell className="text-end text-sm tabular-nums">{f.size ? formatBytes(f.size) : '—'}</Table.Cell>
                            <Table.Cell>
                              <RowMenu f={f} onDelete={() => remove(f.id)} />
                            </Table.Cell>
                          </Table.Row>
                        )
                      })}
                    </Table.Body>
                  </Table.Content>
                </Table.ScrollContainer>
              </Table>
            ) : view === 'gallery' ? (
              <Gallery aria-label="Images" items={PHOTOS.map((ph) => ({ ...ph, caption: ph.alt }))} download header={`Design / Field trip · ${PHOTOS.length} images. Select one to preview; ← / → to browse.`} />
            ) : (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" aria-label="Files">
                {list.map((f) => {
                  return (
                    <li key={f.id}>
                      <Card variant="secondary" data-file-id={f.id}>
                        <Card.Content className="flex flex-col items-center gap-2 p-4 text-center">
                          <FileIcon name={f.name} isFolder={f.kind === 'folder'} size="lg" />
                          <button type="button" className="w-full truncate rounded text-sm font-medium outline-none hover:underline focus-visible:ring-2 focus-visible:ring-focus" onClick={() => preview(f.id)}>
                            {f.name}
                          </button>
                          <span className="text-xs text-muted">{f.size ? formatBytes(f.size) : 'Folder'}</span>
                          <RowMenu f={f} onDelete={() => remove(f.id)} />
                        </Card.Content>
                      </Card>
                    </li>
                  )
                })}
              </ul>
            )}
          </Card.Content>
          </ContextMenu>
        </Card>
        <div className="flex flex-col gap-4">
          <Card>
            <Card.Content>
              <Statistic label="Storage used" value={used / 1024 ** 2} precision={1} suffix="MB of 10 GB" size="sm" />
            </Card.Content>
          </Card>
          <Card>
            <Card.Content>
              <Dropzone label="Upload" maxSize={50 * 1024 ** 2} maxFiles={10} {...up.dropzoneProps} onReject={(r) => r.forEach((x) => toast.danger(`${x.file.name}: ${x.reason}`))} />
            </Card.Content>
          </Card>
        </div>
      </div>
      <FilePreview files={viewable.map(contentOf)} index={open} onIndexChange={setOpen} actions={(f) => <Button size="sm" variant="ghost" onPress={() => toast(`Share link for ${f.name} copied`)}>Share</Button>} />
    </AppLayout>
  )
}
