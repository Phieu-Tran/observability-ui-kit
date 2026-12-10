'use client'

import { useMemo, useState } from 'react'
import { Button, Description, FieldError, InputGroup, Label, Meter, TextField } from '@heroui/react'
import { Check, Eye, EyeSlash, Xmark } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'

export interface PasswordRule {
  id: string
  label: string
  test: (v: string) => boolean
}

export const DEFAULT_RULES: PasswordRule[] = [
  { id: 'len', label: 'At least 12 characters', test: (v) => v.length >= 12 },
  { id: 'case', label: 'Upper and lower case letters', test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
  { id: 'num', label: 'A number', test: (v) => /\d/.test(v) },
  { id: 'sym', label: 'A symbol', test: (v) => /[^A-Za-z0-9]/.test(v) },
]

const LEVELS = [
  { label: 'Too weak', color: 'danger' },
  { label: 'Weak', color: 'danger' },
  { label: 'Fair', color: 'warning' },
  { label: 'Good', color: 'accent' },
  { label: 'Strong', color: 'success' },
] as const

export function scorePassword(v: string, rules = DEFAULT_RULES) {
  return v ? rules.filter((r) => r.test(v)).length : 0
}

export interface PasswordStrengthProps extends DomProps {
  value?: string
  defaultValue?: string
  onChange?: (v: string) => void
  label?: string
  rules?: PasswordRule[]
  name?: string
  isRequired?: boolean
  className?: string
}

/** Password field with show/hide, strength meter and live rule checklist (Tabler password strength). */
export function PasswordStrength({ value, defaultValue = '', onChange, label = 'Password', rules = DEFAULT_RULES, name = 'password', isRequired, className, ...rest }: PasswordStrengthProps) {
  const [inner, setInner] = useState(defaultValue)
  const [show, setShow] = useState(false)
  const v = value ?? inner
  const score = useMemo(() => scorePassword(v, rules), [v, rules])
  const level = LEVELS[Math.round((score / rules.length) * (LEVELS.length - 1))]

  return (
    <TextField {...rest}
      validationBehavior="aria"
      className={`flex w-full max-w-sm flex-col gap-2 ${className ?? ''}`}
      name={name}
      type={show ? 'text' : 'password'}
      value={v}
      isRequired={isRequired}
      onChange={(n) => {
        setInner(n)
        onChange?.(n)
      }}
      validate={(n) => (n && score < rules.length ? 'Meet every rule below' : null)}
    >
      <Label>{label}</Label>
      <InputGroup>
        <InputGroup.Input autoComplete="new-password" />
        <InputGroup.Suffix>
          <Button isIconOnly size="sm" variant="ghost" aria-label={show ? 'Hide password' : 'Show password'} onPress={() => setShow((s) => !s)}>
            {show ? <EyeSlash /> : <Eye />}
          </Button>
        </InputGroup.Suffix>
      </InputGroup>
      <Meter aria-label="Password strength" size="sm" value={score} maxValue={rules.length} color={v ? level.color : 'default'} valueLabel={v ? level.label : '—'}>
        <Label className="text-xs">Strength</Label>
        <Meter.Output className="text-xs" />
        <Meter.Track>
          <Meter.Fill />
        </Meter.Track>
      </Meter>
      <Description>
        <ul className="flex flex-col gap-1" aria-label="Password rules">
          {rules.map((r) => {
            const ok = r.test(v)
            return (
              <li key={r.id} className={`flex items-center gap-1.5 text-xs ${ok ? 'text-success' : 'text-muted'}`}>
                {ok ? <Check className="size-3.5" aria-hidden /> : <Xmark className="size-3.5" aria-hidden />}
                <span>
                  {r.label}
                  <span className="sr-only">{ok ? ' (met)' : ' (not met)'}</span>
                </span>
              </li>
            )
          })}
        </ul>
      </Description>
      <FieldError />
    </TextField>
  )
}
