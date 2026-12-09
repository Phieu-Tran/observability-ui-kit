import { Button, toast } from '@heroui/react'
import { TrashBin } from '@gravity-ui/icons'
import type { CompositeDoc } from '../types'
import { Popconfirm } from './component'

export const doc: CompositeDoc = {
  slug: 'popconfirm',
  name: 'Popconfirm',
  group: 'Inputs & feedback',
  description: 'A small confirmation bubble anchored to the action, with async confirm (spinner until done) and a danger tone.',
  covers: ['AntD Popconfirm'],
  builtFrom: ['Popover', 'Button', 'toast'],
  props: [
    {
      component: 'Popconfirm',
      rows: [
        { name: 'children', type: 'ReactElement', description: 'Trigger element.' },
        { name: 'title / description', type: 'ReactNode', description: 'Question and detail.' },
        { name: 'onConfirm', type: '() => void | Promise<void>', description: 'Closes after the promise resolves.' },
        { name: 'onCancel', type: '() => void', description: 'Cancel handler.' },
        { name: 'tone', type: '"default" | "danger"', default: '"default"', description: 'Danger styles the confirm button.' },
        { name: 'confirmLabel / cancelLabel', type: 'string', default: '"Confirm" / "Cancel"', description: 'Button text.' },
        { name: 'placement', type: '"top" | "bottom" | "left" | "right"', default: '"top"', description: 'Side of the trigger.' },
      ],
    },
  ],
  a11y: ['Dialog with a heading; focus moves into it and returns to the trigger; Escape cancels.'],
  demos: [
    {
      title: 'Danger, async',
      Demo: () => (
        <Popconfirm
          tone="danger"
          title="Delete this project?"
          description="All 24 dashboards will be removed. This cannot be undone."
          confirmLabel="Delete"
          onConfirm={() => new Promise<void>((r) => setTimeout(r, 800)).then(() => void toast.success('Project deleted'))}
        >
          <Button variant="danger-soft">
            <TrashBin />
            Delete project
          </Button>
        </Popconfirm>
      ),
    },
    {
      title: 'Default, bottom',
      Demo: () => (
        <Popconfirm placement="bottom" title="Publish changes?" onConfirm={() => void toast('Published')}>
          <Button variant="secondary">Publish</Button>
        </Popconfirm>
      ),
    },
  ],
}
