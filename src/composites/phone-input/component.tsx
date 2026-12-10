'use client'

import { useMemo, useState } from 'react'
import { Description, FieldError, InputGroup, Label, ListBox, Select, TextField } from '@heroui/react'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface Country {
  code: string
  name: string
  dial: string
  flag: string
  /** Digits expected after the dial code (for validation). */
  length?: [number, number]
}

export const COUNTRIES: Country[] = [
  { code: 'VN', name: 'Vietnam', dial: '+84', flag: '🇻🇳', length: [9, 10] },
  { code: 'US', name: 'United States', dial: '+1', flag: '🇺🇸', length: [10, 10] },
  { code: 'GB', name: 'United Kingdom', dial: '+44', flag: '🇬🇧', length: [10, 10] },
  { code: 'SG', name: 'Singapore', dial: '+65', flag: '🇸🇬', length: [8, 8] },
  { code: 'JP', name: 'Japan', dial: '+81', flag: '🇯🇵', length: [10, 10] },
  { code: 'DE', name: 'Germany', dial: '+49', flag: '🇩🇪', length: [10, 11] },
  { code: 'AU', name: 'Australia', dial: '+61', flag: '🇦🇺', length: [9, 9] },
]

export interface PhoneValue {
  country: string
  number: string
}

export interface PhoneInputProps extends DomProps {
  value?: PhoneValue
  defaultValue?: PhoneValue
  onChange?: (v: PhoneValue & { e164: string }) => void
  countries?: Country[]
  label?: string
  description?: string
  isRequired?: boolean
  className?: string
}

/** Phone number with a country / dial-code picker and length validation (Tabler phone input). */
export function PhoneInput({ value, defaultValue = { country: 'VN', number: '' }, onChange, countries = COUNTRIES, label, description, isRequired, className, ...rest }: PhoneInputProps) {
  const { t, locale } = useKitI18n()
  // Country names in the page's language (Intl), your own name when the browser has none.
  const regions = useMemo(() => new Intl.DisplayNames([locale], { type: 'region' }), [locale])
  const nameOf = (c: Country) => regions.of(c.code) ?? c.name
  const [inner, setInner] = useState(defaultValue)
  const v = value ?? inner
  const country = countries.find((c) => c.code === v.country) ?? countries[0]
  const update = (next: PhoneValue) => {
    setInner(next)
    const c = countries.find((x) => x.code === next.country) ?? countries[0]
    onChange?.({ ...next, e164: `${c.dial}${next.number.replace(/\D/g, '').replace(/^0/, '')}` })
  }

  return (
    <div {...rest} className={`flex w-full max-w-sm flex-col gap-1 ${className ?? ''}`}>
      <TextField
        validationBehavior="aria"
        type="tel"
        name="phone"
        value={v.number}
        isRequired={isRequired}
        onChange={(n) => update({ ...v, number: n.replace(/[^\d\s-]/g, '') })}
        validate={(n) => {
          const digits = n.replace(/\D/g, '').replace(/^0/, '')
          if (!digits || !country.length) return null
          const [min, max] = country.length
          return digits.length < min || digits.length > max ? t('phone.digits', { country: nameOf(country), digits: min === max ? min : `${min}–${max}` }) : null
        }}
      >
        <Label>{label ?? t('phone.label')}</Label>
        <InputGroup>
          <InputGroup.Prefix className="p-0">
            <Select
              aria-label={t('phone.country')}
              className="w-28"
              value={v.country}
              onChange={(k) => k && update({ ...v, country: String(k) })}
              variant="secondary"
            >
              <Select.Trigger className="border-none bg-transparent shadow-none">
                <Select.Value>
                  {() => (
                    <span className="flex items-center gap-1.5 tabular-nums">
                      <span className="text-xs font-medium text-muted">{country.code}</span>
                      {country.dial}
                    </span>
                  )}
                </Select.Value>
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover className="min-w-64">
                <ListBox>
                  {countries.map((c) => (
                    <ListBox.Item key={c.code} id={c.code} textValue={`${nameOf(c)} ${c.dial}`}>
                      <span className="w-6 text-xs font-medium text-muted">{c.code}</span>
                      <span className="flex-1">{nameOf(c)}</span>
                      <span className="text-muted tabular-nums">{c.dial}</span>
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>
          </InputGroup.Prefix>
          <InputGroup.Input inputMode="tel" autoComplete="tel-national" placeholder="912 345 678" />
        </InputGroup>
        {description && <Description>{description}</Description>}
        <FieldError />
      </TextField>
    </div>
  )
}
