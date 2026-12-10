import { useNavigate } from 'react-router-dom'
import { Button } from '@heroui/react'
import { LayoutCells } from '@gravity-ui/icons'
import { EmptyBlock } from '../../blocks/empty-block/component'
import { PageHeader } from '../../blocks/page-header/component'
import { AppLayout } from '../layout/AppLayout'

/** Blank page: the app frame, a page header and an empty area to start a new screen from. */
export function Blank() {
  const navigate = useNavigate()
  return (
    <AppLayout crumbs={[{ label: 'Pages' }, { label: 'Blank page' }]}>
      <PageHeader pretitle="Pages" title="Blank page" description="The app frame with nothing in it. Copy this file to start a new screen." />
      <EmptyBlock
        dashed
        icon={<LayoutCells />}
        title="Your content goes here"
        description="Add blocks top-down: a StatsRow, a ChartCard, a DataTable. See the ui-kit recipes for which ones fit."
        actions={
          <Button variant="secondary" onPress={() => navigate('/kit/blocks')}>
            Browse blocks
          </Button>
        }
      />
    </AppLayout>
  )
}
