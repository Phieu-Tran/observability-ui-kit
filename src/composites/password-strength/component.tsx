'use client'

import { useMemo, useState } from 'react'
import { Button, Description, FieldError, InputGroup, Label, Meter, TextField } from '@heroui/react'
import { Check, Eye, EyeSlash, Xmark } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'
import { useKitI18n, type KitMessageKey } from '../_i18n/i18n'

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
export function PasswordStrength({ value, defaultValue = '', onChange, label, rules = DEFAULT_RULES, name = 'password', isRequired, className, ...rest }: PasswordStrengthProps) {
  const { t } = useKitI18n()
  // The built-in rules and levels speak the page's language; your own rules keep their labels.
  const ruleLabel = (r: PasswordRule) => (DEFAULT_RULES.includes(r) ? t(`password.rule.${r.id}` as KitMessageKey) : r.label)
  const [inner, setInner] = useState(defaultValue)
  const [show, setShow] = useState(false)
  const v = value ?? inner
  const score = useMemo(() => scorePassword(v, rules), [v, rules])
  const levelIndex = Math.round((score / rules.length) * (LEVELS.length - 1))
  const level = LEVELS[levelIndex]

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
      validate={(n) => (n && score < rules.length ? t('password.meetRules') : null)}
    >
      <Label>{label ?? t('password.label')}</Label>
      <InputGroup>
        <InputGroup.Input autoComplete="new-password" />
        <InputGroup.Suffix>
          <Button isIconOnly size="sm" variant="ghost" aria-label={show ? t('password.hide') : t('password.show')} onPress={() => setShow((s) => !s)}>
            {show ? <EyeSlash /> : <Eye />}
          </Button>
        </InputGroup.Suffix>
      </InputGroup>
      <Meter aria-label={t('password.strengthLabel')} size="sm" value={score} maxValue={rules.length} color={v ? level.color : 'default'} valueLabel={v ? t(`password.level.${levelIndex}` as KitMessageKey) : '—'}>
        <Label className="text-xs">{t('password.strength')}</Label>
        <Meter.Output className="text-xs" />
        <Meter.Track>
          <Meter.Fill />
        </Meter.Track>
      </Meter>
      <Description>
        <ul className="flex flex-col gap-1" aria-label={t('password.rules')}>
          {rules.map((r) => {
            const ok = r.test(v)
            return (
              <li key={r.id} className={`flex items-center gap-1.5 text-xs ${ok ? 'text-success' : 'text-muted'}`}>
                {ok ? <Check className="size-3.5" aria-hidden /> : <Xmark className="size-3.5" aria-hidden />}
                <span>
                  {ruleLabel(r)}
                  <span className="sr-only">{' '}{ok ? t('password.met') : t('password.notMet')}</span>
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
