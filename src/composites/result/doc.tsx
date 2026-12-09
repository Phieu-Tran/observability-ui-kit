import { Alert, Button } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { Result } from './component'

export const doc: CompositeDoc = {
  slug: 'result',
  name: 'Result',
  group: 'Data display',
  description: 'Full-width outcome block for success, failure, info, warning, and 403/404/500 pages, with actions and details.',
  covers: ['AntD Result', 'Tabler error-404', 'Tabler error-500', 'Tabler error-maintenance'],
  builtFrom: ['Button', 'Alert', 'semantic soft colors', '@gravity-ui/icons'],
  props: [
    {
      component: 'Result',
      rows: [
        { name: 'status', type: '"success" | "error" | "warning" | "info" | "403" | "404" | "500"', description: 'Preset icon, color and title.' },
        { name: 'title / description', type: 'ReactNode', description: 'Override the preset title, add text.' },
        { name: 'actions', type: 'ReactNode', description: 'Buttons under the text.' },
        { name: 'children', type: 'ReactNode', description: 'Details (error list, receipt).' },
        { name: 'icon', type: 'ReactNode', description: 'Custom icon.' },
      ],
    },
  ],
  a11y: ['Errors use role="alert", others role="status", so the outcome is announced.', 'The large code number is decorative; the heading carries the meaning.'],
  demos: [
    {
      title: 'Success',
      Demo: () => (
        <Result
          status="success"
          title="Payment received"
          description="Order #10482 is confirmed. A receipt was sent to mai@example.com."
          actions={
            <>
              <Button>View order</Button>
              <Button variant="secondary">Continue shopping</Button>
            </>
          }
        />
      ),
    },
    {
      title: 'Error with details',
      Demo: () => (
        <Result status="error" title="Submission failed" description="Fix the items below and try again." actions={<Button variant="danger">Retry</Button>}>
          <Alert status="danger">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>2 problems</Alert.Title>
              <Alert.Description>Tax ID is missing. The card was declined.</Alert.Description>
            </Alert.Content>
          </Alert>
        </Result>
      ),
    },
    { title: '404', Demo: () => <Result status="404" description="The page you are looking for was moved or never existed." actions={<Button>Go home</Button>} /> },
    { title: '403 and 500', Demo: () => <div className="grid w-full gap-4 sm:grid-cols-2"><Result status="403" /><Result status="500" description="We are on it." /></div> },
    { title: 'Info and warning', Demo: () => <div className="grid w-full gap-4 sm:grid-cols-2"><Result status="info" title="Maintenance on Sunday" /><Result status="warning" title="Your trial ends in 3 days" /></div> },
  ],
}
