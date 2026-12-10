import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Input, Label, TextField } from '@heroui/react'
import { describe, expect, it, vi } from 'vitest'
import { AuthLayout, SocialSignIn } from './auth-layout/component'
import { CartSummary, PaymentMethod } from './cart-summary/component'
import { CommentBox } from './comment-box/component'
import { FormLayout, FormSection } from './form-layout/component'
import { Invoice } from './invoice/component'
import { PlanUsage } from './plan-usage/component'
import { planPrice, PricingTable } from './pricing-table/component'
import { SettingRow, SettingsSection } from './settings-section/component'
import { Wizard } from './wizard/component'

describe('form blocks', () => {
  it('SettingsSection is a named region; SettingRow is one switch', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <SettingsSection title="Channels" description="Where Acme reaches you.">
        <SettingRow label="Email" description="Alerts and mentions" onChange={onChange} />
      </SettingsSection>,
    )
    expect(screen.getByRole('region', { name: 'Channels' })).toBeInTheDocument()
    await user.click(screen.getByText('Alerts and mentions'))
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('FormLayout groups fields and submits their data', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(
      <FormLayout title="New project" submitLabel="Create project" onSubmit={(d) => onSubmit(d.get('name'))} error="Name already taken">
        <FormSection title="Basics">
          <TextField name="name" defaultValue="Checkout">
            <Label>Name</Label>
            <Input />
          </TextField>
        </FormSection>
      </FormLayout>,
    )
    expect(screen.getByRole('group', { name: 'Basics' })).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Name already taken')
    await user.click(screen.getByRole('button', { name: 'Create project' }))
    expect(onSubmit).toHaveBeenCalledWith('Checkout')
  })

  it('Wizard shows the step, disables Back on the first step and says Finish on the last', async () => {
    const user = userEvent.setup()
    function Harness() {
      const [step, setStep] = useState(0)
      return (
        <Wizard aria-label="Setup progress" steps={['Workspace', 'Data']} current={step} onBack={step ? () => setStep(0) : undefined} onNext={() => setStep(1)}>
          <p>Step body {step}</p>
        </Wizard>
      )
    }
    render(<Harness />)
    expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Continue' }))
    expect(screen.getByText('Step body 1')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Finish' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Back' })).toBeEnabled()
  })

  it('AuthLayout is the main landmark with the page heading; SocialSignIn reports the provider', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(
      <AuthLayout brand="Acme" title="Sign in" aside={<p>Quote</p>}>
        <SocialSignIn providers={[{ id: 'github', label: 'GitHub' }]} onSelect={onSelect} />
      </AuthLayout>,
    )
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument()
    expect(screen.getByRole('complementary', { name: 'About the product' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'GitHub' }))
    expect(onSelect).toHaveBeenCalledWith('github')
  })

  it('CommentBox sends trimmed text, then clears; empty text cannot be sent', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<CommentBox aria-label="Add an update" submitLabel="Post" onSubmit={onSubmit} />)
    const send = screen.getByRole('button', { name: 'Post' })
    expect(send).toBeDisabled()
    const box = screen.getByRole('textbox', { name: 'Add an update' })
    await user.type(box, '  Rolled back  ')
    await user.click(send)
    expect(onSubmit).toHaveBeenCalledWith('Rolled back', [])
    expect(box).toHaveValue('')
  })

  it('CommentBox in chat mode sends on Enter', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<CommentBox aria-label="Message" submitOnEnter onSubmit={onSubmit} />)
    await user.type(screen.getByRole('textbox', { name: 'Message' }), 'hi{Enter}')
    expect(onSubmit).toHaveBeenCalledWith('hi', [])
  })
})

describe('commerce blocks', () => {
  const PLANS = [
    { id: 'free', name: 'Starter', monthly: 0, features: ['3 dashboards'] },
    { id: 'team', name: 'Team', monthly: 49, features: ['SSO'], popular: true },
  ]

  it('planPrice applies the yearly discount unless a yearly price is given', () => {
    expect(planPrice(PLANS[1], 'monthly')).toBe(49)
    expect(planPrice(PLANS[1], 'yearly')).toBe(39)
    expect(planPrice({ ...PLANS[1], yearly: 40 }, 'yearly')).toBe(40)
  })

  it('PricingTable marks the current plan and reports the choice', async () => {
    const user = userEvent.setup()
    const onChoose = vi.fn()
    render(<PricingTable plans={PLANS} billing="yearly" currentPlanId="free" onChoose={onChoose} compare={[{ feature: 'SSO', values: [false, true] }]} />)
    expect(screen.getByRole('button', { name: 'Current plan' })).toBeDisabled()
    expect(screen.getByText('Most popular')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Choose Team' }))
    expect(onChoose).toHaveBeenCalledWith('team')
    const table = screen.getByRole('grid', { name: 'Plan comparison' })
    expect(within(table).getByText('Not included')).toBeInTheDocument()
  })

  it('PlanUsage writes out which limits are near', () => {
    render(
      <PlanUsage
        plan={{ name: 'Team', status: 'active' }}
        usage={[
          { id: 'a', label: 'Seats', value: 58, max: 60 },
          { id: 'b', label: 'Dashboards', value: 10, max: 50 },
        ]}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Near the limit: Seats.')
  })

  it('Invoice computes the subtotal, tax and total', () => {
    render(<Invoice number="INV-1" status="paid" issued="Dec 9" from={{ name: 'Acme' }} to={{ name: 'Globex' }} taxRate={0.1} lines={[{ description: 'Seats', quantity: 2, unitPrice: 50 }]} />)
    const doc = screen.getByRole('article', { name: 'Invoice INV-1' })
    expect(doc).toHaveTextContent('Subtotal$100.00')
    expect(doc).toHaveTextContent('Tax 10%$10.00')
    expect(doc).toHaveTextContent('Total$110.00')
  })

  it('CartSummary totals lines and rejects a bad promo code', async () => {
    const user = userEvent.setup()
    render(<CartSummary lines={[{ id: 'a', label: 'Team', amount: 100 }]} tax={{ label: 'Tax', amount: 10 }} totalLabel="Due today" onApplyPromo={(c) => (c === 'OK' ? undefined : 'Not valid')} />)
    const summary = screen.getByRole('complementary', { name: 'Order summary' })
    expect(summary).toHaveTextContent('Due today$110.00')
    await user.type(screen.getByRole('textbox', { name: 'Promo code' }), 'NOPE')
    await user.click(screen.getByRole('button', { name: 'Apply' }))
    expect(summary).toHaveTextContent('Not valid')
  })

  it('PaymentMethod is a radio group of saved methods', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <PaymentMethod
        value="visa"
        onChange={onChange}
        options={[
          { id: 'visa', label: 'Visa •• 4242' },
          { id: 'invoice', label: 'Pay by invoice', isDisabled: true },
        ]}
      />,
    )
    expect(screen.getByRole('radio', { name: /Visa/ })).toBeChecked()
    expect(screen.getByRole('radio', { name: /invoice/ })).toBeDisabled()
    expect(onChange).not.toHaveBeenCalled()
    await user.click(screen.getByRole('radio', { name: /Visa/ }))
  })
})
