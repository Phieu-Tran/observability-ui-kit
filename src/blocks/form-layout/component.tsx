'use client'

import { Children, Fragment, type FormEvent, type ReactNode } from 'react'
import { Alert, Button, Card, Form, Separator, Spinner } from '@heroui/react'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n } from '../../composites/_i18n/i18n'

export interface FormSectionProps extends DomProps {
  title: string
  description?: ReactNode
  /** Fields per row from small screens up. */
  columns?: 1 | 2
  children: ReactNode
}

/** A titled group of fields inside a FormLayout. */
export function FormSection({ title, description, columns = 1, children, ...rest }: FormSectionProps) {
  return (
    <fieldset {...rest} className="flex min-w-0 flex-col gap-4">
      <legend className="mb-1 flex flex-col gap-0.5">
        <span className="font-semibold">{title}</span>
        {description && <span className="text-sm text-muted">{description}</span>}
      </legend>
      <div className={columns === 2 ? 'grid gap-4 sm:grid-cols-2' : 'flex flex-col gap-4'}>{children}</div>
    </fieldset>
  )
}

export interface FormLayoutProps extends DomProps {
  title?: ReactNode
  description?: ReactNode
  /** FormSections (separated by rules) or plain fields. */
  children: ReactNode
  /** Called with the form data once the browser and field validation pass. */
  onSubmit: (data: FormData, e: FormEvent<HTMLFormElement>) => void
  submitLabel?: string
  /** Shows a Cancel button. */
  onCancel?: () => void
  cancelLabel?: string
  isSubmitting?: boolean
  /** A problem with the whole form, e.g. from the server. */
  error?: ReactNode
  /** Lets a button elsewhere submit it with `form={id}` (a Wizard footer). */
  id?: string
  /** Hide the built-in buttons when something else submits the form. */
  hideActions?: boolean
  /** Text at the start of the action row: "All fields are required unless marked optional". */
  note?: ReactNode
  /** Render inside a Card (default) or bare. */
  card?: boolean
  className?: string
}

/** A form page or panel: title, sections of fields, a form-level error, and Cancel / Save at the end (Tailwind Plus form layouts, Tabler forms). */
export function FormLayout({ title, description, children, onSubmit, submitLabel: submitLabelIn, onCancel, cancelLabel: cancelLabelIn, isSubmitting, error, id, hideActions, note, card = true, className, ...rest }: FormLayoutProps) {
  const { t } = useKitI18n()
  const submitLabel = submitLabelIn ?? t('form.save')
  const cancelLabel = cancelLabelIn ?? t('form.cancel')
  const parts = Children.toArray(children)
  const body = (
    <Form
      id={id}
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(new FormData(e.currentTarget), e)
      }}
    >
      {/* Announced when it appears. */}
      <div role="alert" className={error ? undefined : 'sr-only'}>
        {error && (
          <Alert status="danger">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Description>{error}</Alert.Description>
            </Alert.Content>
          </Alert>
        )}
      </div>
      {parts.map((p, i) => (
        <Fragment key={i}>
          {i > 0 && <Separator />}
          {p}
        </Fragment>
      ))}
      {!hideActions && (
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-separator pt-4">
          {note && <span className="me-auto text-xs text-muted">{note}</span>}
          {onCancel && (
            <Button variant="secondary" onPress={onCancel} isDisabled={isSubmitting}>
              {cancelLabel}
            </Button>
          )}
          <Button type="submit" isPending={isSubmitting}>
            {({ isPending }) => (
              <>
                {isPending && <Spinner color="current" size="sm" />}
                {submitLabel}
              </>
            )}
          </Button>
        </div>
      )}
    </Form>
  )
  if (!card)
    return (
      <div className={['flex w-full flex-col gap-4', className].filter(Boolean).join(' ')}>
        {title && <h2 className="text-lg font-semibold">{title}</h2>}
        {description && <p className="-mt-2 text-sm text-muted">{description}</p>}
        {body}
      </div>
    )
  return (
    <Card {...rest} className={['w-full', className].filter(Boolean).join(' ')}>
      {(title || description) && (
        <Card.Header>
          {title && <Card.Title>{title}</Card.Title>}
          {description && <Card.Description>{description}</Card.Description>}
        </Card.Header>
      )}
      <Card.Content>{body}</Card.Content>
    </Card>
  )
}
