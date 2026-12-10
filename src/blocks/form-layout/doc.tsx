import { useState } from 'react'
import { Description, FieldError, Input, Label, ListBox, Select, TextArea, TextField, toast } from '@heroui/react'
import type { BlockDoc } from '../types'
import { FormLayout, FormSection } from './component'

function NewProject() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  return (
    <FormLayout
      title="New project"
      description="A project groups services, dashboards and alert rules."
      submitLabel="Create project"
      onCancel={() => void toast('Cancelled')}
      isSubmitting={busy}
      error={error}
      note="All fields are required unless marked optional."
      onSubmit={(data) => {
        setBusy(true)
        setError(null)
        setTimeout(() => {
          setBusy(false)
          if (String(data.get('slug')) === 'checkout') setError('A project called “checkout” already exists. Pick another short name.')
          else toast.success(`Project ${String(data.get('name'))} created`)
        }, 700)
      }}
    >
      <FormSection title="Basics" columns={2}>
        <TextField name="name" isRequired defaultValue="Checkout">
          <Label>Name</Label>
          <Input />
          <FieldError />
        </TextField>
        <TextField name="slug" isRequired defaultValue="checkout" pattern="[a-z0-9\-]+">
          <Label>Short name</Label>
          <Input />
          <Description>Lowercase letters, digits and dashes. Try “checkout” to see a form error.</Description>
          <FieldError />
        </TextField>
      </FormSection>
      <FormSection title="Ownership" description="Who gets paged when its alerts fire.">
        <Select name="team" defaultValue="payments" isRequired fullWidth>
          <Label>Team</Label>
          <Select.Trigger>
            <Select.Value />
            <Select.Indicator />
          </Select.Trigger>
          <Select.Popover>
            <ListBox>
              {['platform', 'payments', 'growth'].map((t) => (
                <ListBox.Item key={t} id={t} textValue={t}>
                  {t[0].toUpperCase() + t.slice(1)}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              ))}
            </ListBox>
          </Select.Popover>
        </Select>
        <TextField name="notes">
          <Label>Notes (optional)</Label>
          <TextArea rows={3} />
        </TextField>
      </FormSection>
    </FormLayout>
  )
}

export const doc: BlockDoc = {
  slug: 'form-layout',
  name: 'FormLayout',
  group: 'Forms',
  description: 'A form page or panel: title and purpose, sections of fields (one or two columns), a form-level error for server problems, and Cancel / Save with a busy state. Can be submitted from a button elsewhere by id.',
  covers: ['Tailwind Plus form layouts', 'Tabler forms', 'AntD Form layout'],
  builtFrom: ['Form', 'Card', 'Alert', 'Button', 'Separator'],
  props: [
    {
      component: 'FormLayout',
      rows: [
        { name: 'title / description', type: 'ReactNode', description: 'What the form creates or changes.' },
        { name: 'children', type: 'ReactNode', description: 'FormSections, separated by rules.' },
        { name: 'onSubmit', type: '(data: FormData, e) => void', description: 'Runs after field validation passes.' },
        { name: 'submitLabel / onCancel / cancelLabel', type: 'string / () => void', default: '"Save"', description: 'Name the result: "Create project", not "Submit".' },
        { name: 'isSubmitting', type: 'boolean', description: 'Spinner on the submit button, Cancel disabled.' },
        { name: 'error', type: 'ReactNode', description: 'Form-level problem (server, conflict) shown at the top.' },
        { name: 'id / hideActions', type: 'string / boolean', description: 'Submit from elsewhere with `form={id}`, e.g. a Wizard footer.' },
        { name: 'note / card', type: 'ReactNode / boolean', default: 'card: true', description: 'Text beside the buttons; bare rendering without a Card.' },
      ],
    },
    {
      component: 'FormSection',
      rows: [
        { name: 'title / description', type: 'string / ReactNode', description: 'Rendered as the fieldset legend.' },
        { name: 'columns', type: '1 | 2', default: '1', description: 'Two fields per row from small screens up.' },
      ],
    },
  ],
  a11y: [
    'Sections are fieldsets with a legend, so each field is announced with its group.',
    'Field errors come from HeroUI validation; the form-level error is an alert at the top of the form.',
  ],
  demos: [
    { title: 'Create with validation and a server error', description: 'Submit with the short name “checkout” to see the form-level error.', Demo: NewProject },
    {
      title: 'Bare, one section',
      Demo: () => (
        <FormLayout card={false} title="Billing contact" submitLabel="Save contact" onSubmit={(d) => void toast.success(`Saved ${String(d.get('email'))}`)}>
          <FormSection title="Contact" columns={2}>
            <TextField name="contact" defaultValue="Mai Tran" isRequired>
              <Label>Name</Label>
              <Input />
              <FieldError />
            </TextField>
            <TextField name="email" type="email" defaultValue="billing@acme.io" isRequired>
              <Label>Email</Label>
              <Input />
              <FieldError />
            </TextField>
          </FormSection>
        </FormLayout>
      ),
    },
  ],
}
