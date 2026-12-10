import { useState } from 'react'
import { Button, toast } from '@heroui/react'
import type { BlockDoc } from '../types'
import { OnboardingChecklist, type ChecklistStep } from './component'

function Setup() {
  const [steps, setSteps] = useState<ChecklistStep[]>([
    { id: 'invite', label: 'Invite your team', done: true },
    { id: 'connect', label: 'Connect a data source', description: 'OpenTelemetry, Prometheus or Kubernetes', done: true },
    { id: 'alert', label: 'Create your first alert rule', description: 'Get paged when something breaks', action: { label: 'Create', onPress: () => void toast('Alert rule editor') } },
    { id: 'status', label: 'Publish a status page', action: { label: 'Publish', onPress: () => void toast('Status page') } },
  ])
  const [hidden, setHidden] = useState(false)
  if (hidden) return <Button variant="secondary" onPress={() => setHidden(false)}>Show the checklist again</Button>
  return (
    <OnboardingChecklist
      className="max-w-md"
      steps={steps}
      onToggle={(id, done) => setSteps((l) => l.map((s) => (s.id === id ? { ...s, done } : s)))}
      headerAction={
        <Button size="sm" variant="secondary" onPress={() => void toast('Tour')}>
          Take the tour
        </Button>
      }
      onDismiss={() => setHidden(true)}
    />
  )
}

export const doc: BlockDoc = {
  slug: 'onboarding-checklist',
  name: 'OnboardingChecklist',
  group: 'Notices',
  description: 'A getting-started card for new workspaces: progress, each step with a short why and the button that does it, ticked steps struck through, and a way to hide the card once everything is done.',
  covers: ['Tabler onboarding card', 'Linear / Vercel getting started', 'AntD Steps checklist'],
  builtFrom: ['Card', 'Checkbox', 'ProgressBar', 'Button'],
  props: [
    {
      component: 'OnboardingChecklist',
      rows: [
        { name: 'steps', type: '{ id; label; description?; done?; action? }[]', description: 'In the order people should do them; `action` is the button that does the step.' },
        { name: 'onToggle', type: '(id, done) => void', description: 'Lets people tick steps by hand; without it the boxes only show progress.' },
        { name: 'title / headerAction', type: 'string / ReactNode', default: 'title: "Get started"', description: 'A tour button fits the header.' },
        { name: 'onDismiss / alwaysDismissible / doneText', type: '() => void / boolean / ReactNode', description: 'The hide button appears when all steps are done (or always).' },
      ],
    },
  ],
  a11y: ['Steps are labelled checkboxes; the progress bar is named after the card.', 'The hide button is named "Hide Get started", not just an ×.'],
  demos: [
    { title: 'Dashboard getting started', Demo: Setup },
    {
      title: 'Read-only and complete',
      Demo: () => (
        <OnboardingChecklist
          className="max-w-md"
          title="Workspace ready"
          steps={[
            { id: 'a', label: 'Invite your team', done: true },
            { id: 'b', label: 'Connect a data source', done: true },
          ]}
          onDismiss={() => void toast('Hidden')}
        />
      ),
    },
  ],
}
