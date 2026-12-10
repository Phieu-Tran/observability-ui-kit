import { useState } from 'react'
import { Button, Checkbox, CheckboxGroup, Description, FieldError, Form, Input, Label, TextField, toast } from '@heroui/react'
import { Result } from '../../composites/result/component'
import type { BlockDoc } from '../types'
import { Wizard } from './component'

function Setup() {
  const [step, setStep] = useState(0)
  const [name, setName] = useState('Acme')
  const [sources, setSources] = useState<string[]>(['otel'])
  const valid = [name.trim().length > 1, sources.length > 0, true][step]
  if (step === 3)
    return <Result status="success" title={`${name} is ready`} description={`${sources.length} data source(s) connecting.`} actions={<Button onPress={() => setStep(0)}>Start again</Button>} />
  return (
    <Wizard
      aria-label="Setup progress"
      steps={[{ title: 'Workspace', description: 'Name it; you can change it later.' }, 'Connect data', 'Review']}
      current={step}
      onBack={step ? () => setStep(step - 1) : undefined}
      onNext={() => setStep(step + 1)}
      isNextDisabled={!valid}
    >
      {step === 0 && (
        <TextField value={name} onChange={setName} isRequired isInvalid={name.trim().length < 2}>
          <Label>Workspace name</Label>
          <Input />
          <FieldError>Use at least 2 characters.</FieldError>
        </TextField>
      )}
      {step === 1 && (
        <CheckboxGroup value={sources} onChange={setSources} isInvalid={!sources.length}>
          <Label>Where should Acme read from?</Label>
          {[
            ['otel', 'OpenTelemetry'],
            ['prom', 'Prometheus'],
            ['k8s', 'Kubernetes'],
          ].map(([id, l]) => (
            <Checkbox key={id} value={id}>
              <Checkbox.Content>
                <Checkbox.Control>
                  <Checkbox.Indicator />
                </Checkbox.Control>
                {l}
              </Checkbox.Content>
            </Checkbox>
          ))}
          <FieldError>Pick at least one source.</FieldError>
        </CheckboxGroup>
      )}
      {step === 2 && (
        <p className="text-sm">
          Create <strong>{name}</strong> reading from {sources.length} source{sources.length === 1 ? '' : 's'}.
        </p>
      )}
    </Wizard>
  )
}

function WithForm() {
  const [step, setStep] = useState(0)
  return (
    <Wizard
      aria-label="Invite progress"
      steps={['Details', 'Confirm']}
      current={step}
      onBack={step ? () => setStep(0) : undefined}
      onNext={() => {
        toast.success('Invitation sent')
        setStep(0)
      }}
      nextFormId={step === 0 ? 'invite-details' : undefined}
      nextLabel={step === 1 ? 'Send invitation' : undefined}
    >
      {step === 0 ? (
        <Form
          id="invite-details"
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            setStep(1)
          }}
        >
          <TextField name="email" type="email" isRequired>
            <Label>Email</Label>
            <Input placeholder="name@acme.io" />
            <Description>Continue validates this form before moving on.</Description>
            <FieldError />
          </TextField>
        </Form>
      ) : (
        <p className="text-sm">They will get an email with a link that works for 7 days.</p>
      )}
    </Wizard>
  )
}

export const doc: BlockDoc = {
  slug: 'wizard',
  name: 'Wizard',
  group: 'Forms',
  description: 'A multi-step flow: progress steps, the current step in a card titled after it, and Back / Continue / Finish. Next can be disabled until the step is valid, or submit the step\'s form so its validation runs first.',
  covers: ['Tabler wizard', 'Tailwind Plus step forms', 'AntD Steps + Form'],
  builtFrom: ['Steps', 'Card', 'Button'],
  props: [
    {
      component: 'Wizard',
      rows: [
        { name: 'aria-label', type: 'string', description: 'Names the progress list.' },
        { name: 'steps', type: '(string | { title; description? })[]', description: 'In order.' },
        { name: 'current / children', type: 'number / ReactNode', description: 'The parent owns the step and renders its fields.' },
        { name: 'onBack / onNext', type: '() => void', description: 'Back is disabled without onBack (first step).' },
        { name: 'nextLabel / backLabel', type: 'string', default: '"Continue" / "Back"', description: '"Finish" on the last step; name the outcome when you can ("Pay $588").' },
        { name: 'isNextDisabled', type: 'boolean', description: 'Until the step is valid.' },
        { name: 'nextFormId', type: 'string', description: 'Next submits that form; move on from its onSubmit.' },
        { name: 'extra / heading', type: 'ReactNode', description: 'Buttons before Next ("Skip"); a card heading other than the step title.' },
      ],
    },
  ],
  a11y: ['The steps are an ordered list with the current step marked; the card heading repeats the step name for screen readers.', 'Each step remounts the Next button, so one press never triggers two steps.'],
  demos: [
    { title: 'Validated steps and a result', Demo: Setup },
    { title: 'Next submits the step’s form', Demo: WithForm },
  ],
}
