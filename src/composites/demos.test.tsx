import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { CompositeDoc } from './types'

// Every demo shipped on a composite's showcase page must render without throwing.
const docs = import.meta.glob<{ doc: CompositeDoc }>('./*/doc.tsx', { eager: true })

describe('composite demos', () => {
  it('discovers every composite (26 priority-1 + DateRangeFilter)', () => {
    expect(Object.keys(docs).length).toBeGreaterThanOrEqual(28)
  })

  for (const [path, { doc }] of Object.entries(docs)) {
    describe(doc.name, () => {
      it('has complete showcase metadata', () => {
        expect(path).toContain(`/${doc.slug}/`)
        expect(doc.description.length).toBeGreaterThan(20)
        expect(doc.covers.length).toBeGreaterThan(0)
        expect(doc.builtFrom.length).toBeGreaterThan(0)
        expect(doc.props.flatMap((p) => p.rows).length).toBeGreaterThan(0)
        expect(doc.a11y.length).toBeGreaterThan(0)
        expect(doc.demos.length).toBeGreaterThan(1)
      })
      for (const d of doc.demos) {
        it(`renders demo “${d.title}”`, () => {
          const { container, unmount } = render(<d.Demo />)
          expect(container.firstChild).not.toBeNull()
          unmount()
        })
      }
    })
  }
})
