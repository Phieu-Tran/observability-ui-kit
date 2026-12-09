import { ToggleButton, ToggleButtonGroup, useTheme } from '@heroui/react'
import { Display, Moon, Sun } from '@gravity-ui/icons'

const OPTIONS = [
  { id: 'light', label: 'Light', Icon: Sun },
  { id: 'dark', label: 'Dark', Icon: Moon },
  { id: 'system', label: 'System', Icon: Display },
] as const

/** Light / dark / system switch backed by HeroUI's own useTheme hook. */
export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme('system')
  return (
    <ToggleButtonGroup
      aria-label="Color theme"
      size="sm"
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[theme]}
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
