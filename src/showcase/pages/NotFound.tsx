import { Button } from '@heroui/react'
import { AppShell } from '../AppShell'

export function NotFound() {
  return (
    <AppShell crumbs={[{ label: 'Not found' }]}>
      <div className="flex flex-col items-start gap-4">
        <h1 className="text-3xl font-semibold">Page not found</h1>
        <p className="text-muted">This page is not part of the kit yet.</p>
        <Button onPress={() => window.history.back()} variant="secondary">
          Go back
        </Button>
      </div>
    </AppShell>
  )
}
