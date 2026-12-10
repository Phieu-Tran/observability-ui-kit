import { useState } from 'react'
import { Button } from '@heroui/react'
import { ArrowRotateRight, Box, Server } from '@gravity-ui/icons'
import { CodeBlock } from '../../composites/code-block/component'
import { DescriptionList } from '../../composites/description-list/component'
import { StatusDot } from '../../composites/status-dot/component'
import type { BlockDoc } from '../types'
import { EntityDrawer } from './component'

function PodDemo() {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState('overview')
  return (
    <>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        <Box />
        Open pod billing-api-82q7
      </Button>
      <EntityDrawer
        isOpen={open}
        onOpenChange={setOpen}
        kind="Pod"
        icon={<Box />}
        title="billing-api-82q7-16l0"
        subtitle="billing · on sgp-k8s-03"
        status={<StatusDot status="error" label="CrashLoopBackOff" size="sm" />}
        actions={
          <Button size="sm" variant="tertiary">
            <ArrowRotateRight />
            Restart
          </Button>
        }
        selectedTab={tab}
        onTabChange={setTab}
        tabs={[
          {
            id: 'overview',
            label: 'Overview',
            content: (
              <DescriptionList
                columns={2}
                size="sm"
                items={[
                  { label: 'Workload', value: 'billing-api' },
                  { label: 'Restarts', value: '22' },
                  { label: 'Node', value: 'sgp-k8s-03' },
                  { label: 'Image', value: 'acme/billing:5.0.3' },
                ]}
              />
            ),
          },
          { id: 'events', label: 'Events', count: 2, content: <p className="text-sm">Back-off restarting failed container (×23)</p> },
          { id: 'yaml', label: 'YAML', content: <CodeBlock language="yaml" code={'kind: Pod\nmetadata:\n  name: billing-api-82q7-16l0'} /> },
        ]}
      />
    </>
  )
}

function SimpleDemo() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        <Server />
        Open host (no tabs, fixed width)
      </Button>
      <EntityDrawer isOpen={open} onOpenChange={setOpen} kind="Host" icon={<Server />} title="sgp-pg-02" subtitle="Singapore · PostgreSQL 17" resizable={false} defaultWidth={420} status={<StatusDot status="error" label="Critical" size="sm" />}>
        <p className="text-sm">PostgreSQL is down. Replication lag above 5 minutes.</p>
      </EntityDrawer>
    </>
  )
}

export const doc: BlockDoc = {
  slug: 'entity-drawer',
  name: 'EntityDrawer',
  group: 'Data',
  description: 'The detail panel for any row: it slides in from the end and keeps the list visible, has the same header for every kind (kind, status, title, subtitle, actions), takes the content per kind as tabs, and can be widened by dragging its edge. The page owns which object and tab are open, so it can keep them in the URL.',
  covers: ['Grafana Traces Drilldown drawer', 'AWS CloudWatch side panel', 'Komodor / Headlamp resource drawer', 'Datadog side panel'],
  builtFrom: ['Drawer', 'Tabs'],
  props: [
    {
      component: 'EntityDrawer',
      rows: [
        { name: 'isOpen / onOpenChange', type: 'boolean / (open) => void', description: 'Controlled; derive isOpen from the URL (?open=pod:name).' },
        { name: 'kind / title / subtitle', type: 'string / ReactNode / ReactNode', description: 'Pod / billing-api-82q7 / billing · on sgp-k8s-03. The title is the dialog heading.' },
        { name: 'icon / status / actions', type: 'ReactNode', description: 'Icon tile, a StatusDot beside the kind, header buttons.' },
        { name: 'tabs', type: '{ id, label, count?, content }[]', description: 'One renderer per kind. Without tabs, children are the body.' },
        { name: 'selectedTab / onTabChange', type: 'string / (id) => void', description: 'Controlled tab, to keep it in the URL.' },
        { name: 'defaultWidth / minWidth / resizable', type: 'number / number / boolean', default: '560 / 380 / true', description: 'Width from sm up; phones always get the full width.' },
      ],
    },
  ],
  a11y: [
    'A modal dialog (React Aria): focus moves in and is trapped, Escape and the close button close it, focus returns to the row.',
    'The resize handle is a focusable separator with its value; Left/Right arrows resize (Shift for big steps), Home/End go to the widest and narrowest.',
  ],
  demos: [
    { title: 'Pod with tabs and actions', Demo: PodDemo },
    { title: 'Simple body, fixed width', Demo: SimpleDemo },
  ],
}
