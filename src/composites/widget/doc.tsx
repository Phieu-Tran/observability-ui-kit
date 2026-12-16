import { useState } from 'react'
import { Button, Dropdown, Label, ToggleButton, ToggleButtonGroup } from '@heroui/react'
import { Ellipsis } from '@gravity-ui/icons'
import { series } from '../_demo/data'
import type { CompositeDoc } from '../types'
import { KpiGroup } from '../kpi-group/component'
import { Sparkline } from '../sparkline/component'
import { Widget, type WidgetStatus } from './component'

function Chart() {
  return (
    <Widget
      title="Requests"
      description="Per minute, last 48 minutes"
      legend={[{ label: 'checkout', color: 0 }]}
      actions={
        <Dropdown>
          <Button isIconOnly size="sm" variant="ghost" aria-label="Panel menu">
            <Ellipsis />
          </Button>
          <Dropdown.Popover>
            <Dropdown.Menu aria-label="Panel menu">
              <Dropdown.Item id="view">
                <Label>View query</Label>
              </Dropdown.Item>
              <Dropdown.Item id="csv">
                <Label>Download CSV</Label>
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      }
      footer="Prometheus · updated 12 s ago"
      className="w-full max-w-xl"
    >
      <Sparkline data={series(3, 48, 420, 80)} type="area" width="100%" height={140} color={0} aria-label="checkout requests per minute, last 48 minutes" />
    </Widget>
  )
}

function States() {
  const [status, setStatus] = useState<WidgetStatus>('loading')
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <ToggleButtonGroup aria-label="State" selectionMode="single" selectedKeys={new Set([status])} onSelectionChange={(k) => k.size && setStatus([...k][0] as WidgetStatus)} size="sm">
        {(['loading', 'empty', 'error', 'ready'] as const).map((s) => (
          <ToggleButton key={s} id={s}>
            {s}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <Widget title="Disk usage" description="/var/lib/postgresql" status={status} onRetry={() => setStatus('loading')} emptyText="No disk metrics in the last hour." minHeight={140}>
        <p className="text-2xl font-semibold">72%</p>
      </Widget>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'widget',
  name: 'Widget',
  group: 'Layout',
  description:
    'The frame of a dashboard tile: a quiet shell with the title, description, legend and actions, a raised content area for a chart, table, map or KPIs, and an optional footer. It owns the states every tile needs (loading, no data, failed with Retry) at a fixed height so the grid does not jump. DashboardBoard draws its panels with it.',
  covers: ['HeroUI Pro Widget', 'Grafana panels', 'Datadog widgets', 'Tabler card with chart', 'AntD Card (title + extra)'],
  builtFrom: ['Skeleton', 'Button', 'semantic tokens'],
  props: [
    {
      component: 'Widget',
      rows: [
        { name: 'title / description', type: 'ReactNode', description: 'Header text; the title names the section.' },
        { name: 'legend', type: '{ label, color: slot | CSS colour }[]', description: 'Series dots at the end of the header (same slots as the chart).' },
        { name: 'actions', type: 'ReactNode', description: 'Menu, range switch, QueryInspector.' },
        { name: 'footer', type: 'ReactNode', description: 'Source, last update, a link.' },
        { name: 'status', type: "'ready' | 'loading' | 'empty' | 'error'", default: "'ready'", description: 'Children render only when ready.' },
        { name: 'emptyText / errorText / onRetry', type: 'ReactNode / () => void', description: 'Words for the states; onRetry adds a Retry button.' },
        { name: 'flush', type: 'boolean', description: 'Content edge to edge (tables, maps, KPI groups).' },
        { name: 'minHeight', type: 'number', default: '160', description: 'Content height while not ready (px).' },
        { name: 'headingLevel', type: '2 | 3 | 4', default: '3', description: 'Level of the title heading.' },
      ],
    },
  ],
  a11y: [
    'A section named by its title heading, so a dashboard reads as a list of landmarks.',
    'Loading sets aria-busy and a "Loading" status; a failure is an alert, so it is announced; no data is said in words, not shown as an empty box.',
  ],
  demos: [
    { title: 'Chart with legend, menu and footer', Demo: Chart },
    { title: 'Loading, empty, error', description: 'Switch the state; Retry goes back to loading.', Demo: States },
    {
      title: 'KPIs, flush',
      Demo: () => (
        <Widget title="This week" flush className="w-full max-w-xl">
          <KpiGroup
            variant="secondary"
            items={[
              { id: 'rev', label: 'Revenue', value: 48210, format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }, trend: 6.2 },
              { id: 'orders', label: 'Orders', value: 1284, trend: -1.4 },
              { id: 'refunds', label: 'Refunds', value: 12, trend: 20, invertTrend: true, tone: 'warning' },
            ]}
          />
        </Widget>
      ),
    },
  ],
}
