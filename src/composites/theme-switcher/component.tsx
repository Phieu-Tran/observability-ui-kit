'use client'

import { Button, Dropdown, Label, ToggleButton, ToggleButtonGroup, Tooltip, useTheme } from '@heroui/react'
import { Display, Moon, Sun } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'

const OPTIONS = [
  { id: 'light', label: 'Light', Icon: Sun },
  { id: 'dark', label: 'Dark', Icon: Moon },
  { id: 'system', label: 'System', Icon: Display },
] as const

export interface ThemeSwitcherProps extends DomProps {
  /** segmented: three buttons · dropdown: menu · toggle: one icon button that flips light/dark. */
  variant?: 'segmented' | 'dropdown' | 'toggle'
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

/** Light / dark / system switch on top of HeroUI's useTheme (AntD ConfigProvider theme algorithm). */
export function ThemeSwitcher({ variant = 'segmented', size = 'sm', className, ...rest }: ThemeSwitcherProps) {
  const { theme, resolvedTheme, setTheme } = useTheme('system')

  if (variant === 'toggle') {
    const next = resolvedTheme === 'dark' ? 'light' : 'dark'
    return (
      <Tooltip delay={300}>
        <Button isIconOnly size={size} variant="ghost" aria-label={`Switch to ${next} theme`} className={className} onPress={() => setTheme(next)}>
          {resolvedTheme === 'dark' ? <Sun /> : <Moon />}
        </Button>
        <Tooltip.Content>
          <p>Switch to {next} theme</p>
        </Tooltip.Content>
      </Tooltip>
    )
  }

  if (variant === 'dropdown') {
    const current = OPTIONS.find((o) => o.id === theme) ?? OPTIONS[2]
    return (
      <Dropdown>
        <Button size={size} variant="secondary" aria-label={`Theme: ${current.label}`} className={className}>
          <current.Icon />
          {current.label}
        </Button>
        <Dropdown.Popover>
          <Dropdown.Menu
            aria-label="Theme"
            selectionMode="single"
            selectedKeys={[theme]}
            onSelectionChange={(keys) => {
              const [k] = [...(keys as Set<string>)]
              if (k) setTheme(k)
            }}
          >
            {OPTIONS.map(({ id, label, Icon }) => (
              <Dropdown.Item key={id} id={id} textValue={label}>
                <Icon />
                <Label>{label}</Label>
              </Dropdown.Item>
            ))}
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>
    )
  }

  return (
    <ToggleButtonGroup {...rest}
      aria-label="Color theme"
      size={size}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[theme]}
      className={className}
      onSelectionChange={(keys) => {
        const [k] = [...keys]
        if (k) setTheme(String(k))
      }}
    >
      {OPTIONS.map(({ id, label, Icon }, i) => (
        <ToggleButton key={id} id={id} isIconOnly aria-label={label}>
          {i > 0 && <ToggleButtonGroup.Separator />}
          <Icon />
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  )
}
