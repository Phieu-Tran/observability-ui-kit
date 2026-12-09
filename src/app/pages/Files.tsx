import { useState } from 'react'
import { Breadcrumbs, Button, Card, Dropdown, Label, Table, ToggleButton, ToggleButtonGroup, toast } from '@heroui/react'
import { EllipsisVertical, File, FileText, Folder, LayoutCells, LayoutList, Picture, FileZipper, FileLetterX } from '@gravity-ui/icons'
import { PHOTOS } from '../../composites/_demo/art'
import { Dropzone, formatBytes, type UploadItem } from '../../composites/dropzone/component'
import { Image, Lightbox } from '../../composites/image/component'
import { Masonry } from '../../composites/masonry/component'
import { Statistic } from '../../composites/statistic/component'
import { PageHeader } from '../blocks/PageHeader'
import { relative } from '../data/seed'
import { files as seed, type FileItem } from '../data/workspace'
import { AppLayout } from '../layout/AppLayout'

const ICON = { folder: Folder, pdf: FileText, image: Picture, sheet: FileLetterX, doc: File, zip: FileZipper }
const TONE = { folder: 'text-warning', pdf: 'text-danger', image: 'text-accent', sheet: 'text-success', doc: 'text-accent', zip: 'text-muted' }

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
  const [list, setList] = useState(seed)
  const [view, setView] = useState('list')
  const [preview, setPreview] = useState<number | null>(null)
  const [uploads, setUploads] = useState<UploadItem[]>([])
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
          <Card.Content>
            {view === 'list' ? (
              <Table variant="secondary">
                <Table.ScrollContainer>
                  <Table.Content aria-label="Files" className="min-w-[560px]">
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
                        const I = ICON[f.kind]
                        return (
                          <Table.Row key={f.id} id={f.id}>
                            <Table.Cell>
                              <span className="flex items-center gap-2">
                                <I className={`size-5 ${TONE[f.kind]}`} aria-hidden />
                                {f.name}
                              </span>
                            </Table.Cell>
                            <Table.Cell className="text-sm">{f.owner}</Table.Cell>
                            <Table.Cell className="text-sm text-muted">{relative(f.modified)}</Table.Cell>
                            <Table.Cell className="text-end text-sm tabular-nums">{f.size ? formatBytes(f.size) : '—'}</Table.Cell>
                            <Table.Cell>
                              <RowMenu f={f} onDelete={() => setList((l) => l.filter((x) => x.id !== f.id))} />
                            </Table.Cell>
                          </Table.Row>
                        )
                      })}
                    </Table.Body>
                  </Table.Content>
                </Table.ScrollContainer>
              </Table>
            ) : view === 'gallery' ? (
              <div className="flex flex-col gap-3">
                <p className="text-sm text-muted">Design / Field trip · {PHOTOS.length} images. Select one to preview; ← / → to browse.</p>
                <Masonry
                  aria-label="Images"
                  items={PHOTOS}
                  getKey={(ph) => ph.id}
                  columns={{ base: 2, md: 3, xl: 4 }}
                  gap={12}
                  render={(ph, i) => <Image src={ph.src} alt={ph.alt} ratio={`${ph.width} / ${ph.height}`} zoomOnHover onPress={() => setPreview(i)} caption={ph.alt} />}
                />
                <Lightbox items={PHOTOS.map((ph) => ({ src: ph.src, alt: ph.alt, caption: ph.alt, download: true }))} index={preview} onIndexChange={setPreview} />
              </div>
            ) : (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" aria-label="Files">
                {list.map((f) => {
                  const I = ICON[f.kind]
                  return (
                    <li key={f.id}>
                      <Card variant="secondary">
                        <Card.Content className="flex flex-col items-center gap-2 p-4 text-center">
                          <I className={`size-10 ${TONE[f.kind]}`} aria-hidden />
                          <span className="w-full truncate text-sm font-medium">{f.name}</span>
                          <span className="text-xs text-muted">{f.size ? formatBytes(f.size) : 'Folder'}</span>
                          <RowMenu f={f} onDelete={() => setList((l) => l.filter((x) => x.id !== f.id))} />
                        </Card.Content>
                      </Card>
                    </li>
                  )
                })}
              </ul>
            )}
          </Card.Content>
        </Card>
        <div className="flex flex-col gap-4">
          <Card>
            <Card.Content>
              <Statistic label="Storage used" value={used / 1024 ** 2} precision={1} suffix="MB of 10 GB" size="sm" />
            </Card.Content>
          </Card>
          <Card>
            <Card.Content>
              <Dropzone
                label="Upload"
                maxSize={50 * 1024 ** 2}
                items={uploads}
                onRemove={(id) => setUploads((u) => u.filter((x) => x.id !== id))}
                onFiles={(fs) => {
                  const now = Date.now()
                  setUploads((u) => [...u, ...fs.map((f, i) => ({ id: `${now}-${i}`, name: f.name, size: f.size, status: 'done' as const }))])
                  setList((l) => [...fs.map((f, i) => ({ id: `n${now}-${i}`, name: f.name, kind: 'doc' as const, size: f.size, modified: new Date(), owner: 'Mai Tran' })), ...l])
                  toast.success(`${fs.length} file(s) uploaded`)
                }}
              />
            </Card.Content>
          </Card>
        </div>
      </div>
    </AppLayout>
  )
}
