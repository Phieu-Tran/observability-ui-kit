import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes, HeroRouter } from '../App'
import { CATEGORY_ORDER, exampleTotal, primitives } from './registry'
import { Inline } from './ui/Markdown'
import { ThemeSwitcher } from '../composites/theme-switcher/component'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <HeroRouter>
        <AppRoutes />
      </HeroRouter>
    </MemoryRouter>,
  )
}

describe('primitive registry', () => {
  it('covers every component documented in the installed @heroui/react', () => {
    const docs = readdirSync(join(process.cwd(), 'node_modules/@heroui/react/docs/components')).filter((f) => f.endsWith('.md'))
    expect(primitives).toHaveLength(docs.length)
    expect(primitives).toHaveLength(73)
  })

  it('puts every component in one of HeroUI’s categories and gives it examples and props', () => {
    for (const p of primitives) {
      expect(CATEGORY_ORDER, p.slug).toContain(p.category)
      expect(p.examples.length, p.slug).toBeGreaterThan(0)
      expect(p.api.length, p.slug).toBeGreaterThan(0)
    }
    expect(exampleTotal).toBeGreaterThan(600)
  })

  it('every example module exports the component the registry points to', async () => {
    const modules = import.meta.glob<Record<string, unknown>>('../primitives/generated/**/*.tsx', { eager: true })
    for (const p of primitives) {
      for (const ex of p.examples) {
        const mod = modules[`../primitives/generated/${ex.file}`]
        expect(mod, ex.file).toBeDefined()
        expect(typeof (ex.isDefault ? mod.default : mod[ex.exportName]), ex.file).toBe('function')
      }
    }
  })
})

describe('showcase pages', () => {
  it('overview lists all 73 components and the 4 layers', async () => {
    renderAt('/kit')
    expect(await screen.findByRole('heading', { level: 1, name: 'Observability UI Kit' })).toBeInTheDocument()
    const table = screen.getByRole('grid', { name: 'HeroUI components' })
    // header row + one row per component
    expect(within(table).getAllByRole('row')).toHaveLength(74)
    for (const layer of ['Layer 1 · Primitives', 'Layer 2 · Composites', 'Layer 3 · Blocks', 'Layer 4 · Templates']) {
      expect(screen.getAllByText(layer).length).toBeGreaterThan(0)
    }
  })

  it('a component page has the 6 parts and renders its first example', async () => {
    renderAt('/kit/primitives/button')
    expect(await screen.findByRole('heading', { level: 1, name: 'Button' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /HeroUI docs/ })).toHaveAttribute('href', 'https://heroui.com/docs/react/components/button')
    expect(screen.getByRole('radiogroup', { name: 'Preview width' }) ?? screen.getByLabelText('Preview width')).toBeTruthy()
    for (const tab of [/Examples/, /Props/, /Accessibility/, /Quality/]) expect(screen.getByRole('tab', { name: tab })).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Click me' }, { timeout: 5000 })).toBeInTheDocument()
  })

  it('props tab shows the API table from the docs', async () => {
    const user = userEvent.setup()
    renderAt('/kit/primitives/chip')
    await user.click(await screen.findByRole('tab', { name: 'Props' }))
    const table = await screen.findByRole('grid', { name: 'Chip props' })
    expect(within(table).getByText('color')).toBeInTheDocument()
  })

  it('unknown routes show the not-found page', async () => {
    renderAt('/kit/nope')
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })
})

describe('command palette', () => {
  it('opens with Ctrl+K and filters components', async () => {
    const user = userEvent.setup()
    renderAt('/kit')
    await user.keyboard('{Control>}k{/Control}')
    const field = await screen.findByRole('searchbox', { name: 'Search components and examples' })
    await user.type(field, 'date picker')
    const results = screen.getByRole('listbox', { name: 'Results' })
    expect(within(results).getAllByRole('option')[0]).toHaveTextContent('DatePicker')
  })
})

describe('theme switcher', () => {
  it('applies the dark theme to <html> with HeroUI useTheme', async () => {
    const user = userEvent.setup()
    render(<ThemeSwitcher />)
    await user.click(screen.getByRole('radio', { name: 'Dark' }))
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    await user.click(screen.getByRole('radio', { name: 'Light' }))
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })
})

describe('inline markdown', () => {
  it('renders code, bold, links and keys', () => {
    render(<Inline text="Use `isDisabled` with **care**, see [docs](https://heroui.com) and press <kbd>Esc</kbd>" />)
    expect(screen.getByText('isDisabled').tagName).toBe('CODE')
    expect(screen.getByText('care').tagName).toBe('STRONG')
    expect(screen.getByRole('link', { name: 'docs' })).toHaveAttribute('href', 'https://heroui.com')
  })
})
