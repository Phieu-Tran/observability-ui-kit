import type { CompositeDoc } from '../types'
import { ThemeSwitcher } from './component'

export const doc: CompositeDoc = {
  slug: 'theme-switcher',
  name: 'ThemeSwitcher',
  group: 'Layout',
  description: 'Switch between HeroUI’s light and dark default theme or follow the OS. The choice is stored in localStorage by HeroUI’s useTheme.',
  covers: ['AntD ConfigProvider (theme algorithm)', 'Tabler color modes'],
  builtFrom: ['useTheme', 'ToggleButtonGroup', 'Dropdown', 'Button', 'Tooltip'],
  props: [
    {
      component: 'ThemeSwitcher',
      rows: [
        { name: 'variant', type: '"segmented" | "dropdown" | "toggle"', default: '"segmented"', description: 'Presentation.' },
        { name: 'size', type: '"sm" | "md" | "lg"', default: '"sm"', description: 'Button size.' },
      ],
    },
  ],
  a11y: ['Segmented variant is a radio group (arrow keys move between options).', 'Toggle variant announces the target theme in its label.'],
  demos: [
    { title: 'Segmented', Demo: () => <ThemeSwitcher /> },
    { title: 'Dropdown', Demo: () => <ThemeSwitcher variant="dropdown" /> },
    { title: 'Toggle', Demo: () => <ThemeSwitcher variant="toggle" /> },
  ],
}
