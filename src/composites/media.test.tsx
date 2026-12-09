import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Carousel } from './carousel/component'
import { Image, Lightbox } from './image/component'
import { Masonry } from './masonry/component'
import { ScrollSpy } from './scroll-spy/component'
import { Splitter } from './splitter/component'
import { Tour } from './tour/component'

const ITEMS = [
  { src: 'a.png', alt: 'Alpha' },
  { src: 'b.png', alt: 'Beta' },
  { src: 'c.png', alt: 'Gamma' },
]

describe('Image', () => {
  it('is a named button when pressable, and shows a fallback on error', async () => {
    const onPress = vi.fn()
    const { container } = render(<Image src="x.png" alt="Dunes" onPress={onPress} />)
    await userEvent.click(screen.getByRole('button', { name: 'Open Dunes' }))
    expect(onPress).toHaveBeenCalled()
    fireEvent.error(container.querySelector('img')!)
    expect(screen.getByText('Image unavailable')).toBeInTheDocument()
  })
})

describe('Lightbox', () => {
  function Harness() {
    const [i, setI] = useState<number | null>(0)
    return <Lightbox items={ITEMS} index={i} onIndexChange={setI} />
  }

  it('browses with buttons and arrow keys, and names the dialog with the position', async () => {
    render(<Harness />)
    expect(await screen.findByRole('dialog', { name: 'Alpha, 1 of 3' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next image' }))
    expect(screen.getByRole('dialog', { name: 'Beta, 2 of 3' })).toBeInTheDocument()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('dialog', { name: 'Gamma, 3 of 3' })).toBeInTheDocument()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('dialog', { name: 'Alpha, 1 of 3' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Show Gamma' }))
    expect(screen.getByRole('button', { name: 'Show Gamma' })).toHaveAttribute('aria-current', 'true')
  })
})

describe('Carousel', () => {
  it('is a labelled carousel region with named slides and a pause button when autoplaying', async () => {
    render(
      <Carousel aria-label="Highlights" autoplay={3000}>
        <p>One</p>
        <p>Two</p>
        <p>Three</p>
      </Carousel>,
    )
    const region = screen.getByRole('region', { name: 'Highlights' })
    expect(region).toHaveAttribute('aria-roledescription', 'carousel')
    expect(within(region).getAllByRole('group', { hidden: true }).map((g) => g.getAttribute('aria-label'))).toEqual(['1 of 3', '2 of 3', '3 of 3'])
    const pause = screen.getByRole('button', { name: 'Pause slides' })
    await userEvent.click(pause)
    expect(screen.getByRole('button', { name: 'Play slides' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Go to slide 1' })).toHaveAttribute('aria-current', 'true')
  })
})

describe('Masonry', () => {
  it('keeps items in data order in the DOM', () => {
    render(<Masonry aria-label="Notes" items={['a', 'b', 'c', 'd']} getKey={(x) => x} render={(x) => <span>{x}</span>} columns={2} />)
    expect(within(screen.getByRole('list', { name: 'Notes' })).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['a', 'b', 'c', 'd'])
  })
})

describe('Splitter', () => {
  it('is a focusable separator that resizes with the keyboard and collapses with Enter', async () => {
    const onSize = vi.fn()
    render(
      <Splitter defaultSize={40} min={20} max={80} step={10} collapsible onSizeChange={onSize} aria-label="Resize list">
        <div>List</div>
        <div>Detail</div>
      </Splitter>,
    )
    const sep = screen.getByRole('separator', { name: 'Resize list' })
    expect(sep).toHaveAttribute('aria-valuenow', '40')
    sep.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(sep).toHaveAttribute('aria-valuenow', '50')
    await userEvent.keyboard('{End}')
    expect(sep).toHaveAttribute('aria-valuenow', '80')
    await userEvent.keyboard('{Enter}')
    expect(sep).toHaveAttribute('aria-valuenow', '20')
    await userEvent.keyboard('{Enter}')
    expect(sep).toHaveAttribute('aria-valuenow', '80')
    expect(onSize).toHaveBeenLastCalledWith(80)
  })
})

describe('ScrollSpy', () => {
  it('renders a labelled nav of links with exactly one current section', () => {
    render(
      <>
        <section id="s1">One</section>
        <section id="s2">Two</section>
        <ScrollSpy items={[{ id: 's1', label: 'One' }, { id: 's2', label: 'Two' }]} />
      </>,
    )
    const nav = screen.getByRole('navigation', { name: 'On this page' })
    expect(within(nav).getAllByRole('link').filter((a) => a.getAttribute('aria-current') === 'location')).toHaveLength(1)
    expect(within(nav).getByRole('link', { name: 'Two' })).toHaveAttribute('href', '#s2')
  })
})

describe('Tour', () => {
  it('walks through steps in a modal dialog and finishes', async () => {
    const onFinish = vi.fn()
    function Harness() {
      const [open, setOpen] = useState(true)
      return (
        <>
          <button data-target="x">Target</button>
          <Tour isOpen={open} onOpenChange={setOpen} onFinish={onFinish} steps={[{ title: 'Hello' }, { target: '[data-target="x"]', title: 'This button', description: 'It does things.' }]} />
        </>
      )
    }
    render(<Harness />)
    expect(screen.getByRole('dialog', { name: 'Hello' })).toHaveAttribute('aria-modal', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    const d = screen.getByRole('dialog', { name: 'This button' })
    expect(d).toHaveAccessibleDescription('It does things.')
    expect(within(d).getByText('Step 2 of 2')).toBeInTheDocument()
    await userEvent.click(within(d).getByRole('button', { name: 'Done' }))
    expect(onFinish).toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('Esc skips without finishing', async () => {
    const onFinish = vi.fn()
    const onOpenChange = vi.fn()
    render(<Tour isOpen onOpenChange={onOpenChange} onFinish={onFinish} steps={[{ title: 'Hello' }]} />)
    await act(async () => {
      fireEvent.keyDown(screen.getByRole('dialog', { name: 'Hello' }), { key: 'Escape' })
    })
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(onFinish).not.toHaveBeenCalled()
  })
})
